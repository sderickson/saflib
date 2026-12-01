import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createReviewRouter } from "./index.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";

const env = {
  ...process.env,
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.com",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.com",
};
const git = (cwd: string, args: string[]) =>
  execFileSync("git", args, { cwd, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }).trim();

const narrative = (sealCurrent: "always" | "configured", renameCurrent = "") => `# Branch

Why.

## Feature: Audit routes {#audit}

Commits: COMMIT

The seal route is always mounted.

### Question: Should the seal route always be mounted? {#seal-mount}

- [${sealCurrent === "always" ? "x" : " "}] Always mount it {#always}
- [${sealCurrent === "configured" ? "x" : " "}] Mount it only when sealing is set up {#configured}

### Question: Anything to rename? {#rename}
${renameCurrent ? `\nCurrent: ${renameCurrent}\n` : ""}`;

describe("PUT /api/review/answers", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;
  let commit: string;

  const put = (markdown: string) =>
    request(lease.app).put("/api/review/narrative").send({ markdown: markdown.replace("COMMIT", commit.slice(0, 8)), base: "main", head: "feature" });
  const answer = (body: Record<string, unknown>) =>
    request(lease.app).put("/api/review/answers").send({ base: "main", head: "feature", ...body });
  const questions = async () =>
    (await request(lease.app).get("/api/review/narrative?base=main&head=feature")).body.narrative.bundles[0].questions as Array<{
      id: string;
      status: string;
      answer: { choice: string | null; text: string | null } | null;
    }>;

  beforeAll(async () => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-answers-"));
    git(repo, ["init", "-b", "main"]);
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "@fixture/root", private: true }));
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "base"]);
    git(repo, ["checkout", "-b", "feature"]);
    writeFileSync(join(repo, "x.txt"), "x\n");
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "feature"]);
    commit = git(repo, ["rev-parse", "HEAD"]);
    lease = createDevSiteHttpApp({ repo_root: repo, mainRef: "main", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
    expect((await put(narrative("always"))).status).toBe(200);
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  it("starts unanswered", async () => {
    expect((await questions()).map((q) => q.status)).toEqual(["unanswered", "unanswered"]);
  });

  it("settles a multiple-choice question when the reviewer picks the current option", async () => {
    const res = await answer({ bundle: "audit", question: "seal-mount", choice: "always", text: null });
    expect(res.status).toBe(200);
    expect(res.body.question).toMatchObject({ id: "seal-mount", status: "settled", answer: { choice: "always", text: null } });
  });

  it("waits on the author for another option, and settles once the author makes it current", async () => {
    await answer({ bundle: "audit", question: "seal-mount", choice: "configured", text: "Products should opt in" });
    expect((await questions())[0]).toMatchObject({ status: "waiting", answer: { choice: "configured", text: "Products should opt in" } });
    await put(narrative("configured"));
    expect((await questions())[0]!.status).toBe("settled");
  });

  it("free-form: waits, shows the author's change, and settles once the reviewer sees it", async () => {
    await answer({ bundle: "audit", question: "rename", choice: null, text: "Call it seal-on-demand" });
    expect((await questions())[1]!.status).toBe("waiting");
    await put(narrative("configured", "Renamed to seal-on-demand."));
    expect((await questions())[1]!.status).toBe("changed");
    await answer({ bundle: "audit", question: "rename", choice: null, text: "Thanks" });
    expect((await questions())[1]!.status).toBe("settled");
  });

  it("keeps answers when the narrative is rewritten, and clears one with neither choice nor text", async () => {
    await put(narrative("configured", "Renamed to seal-on-demand."));
    expect((await questions())[1]!.answer).toMatchObject({ text: "Thanks" });
    await answer({ bundle: "audit", question: "rename", choice: null, text: null });
    expect((await questions())[1]).toMatchObject({ status: "unanswered", answer: null });
  });

  it("rejects unknown questions and choices", async () => {
    expect((await answer({ bundle: "audit", question: "nope", choice: null, text: "x" })).status).toBe(404);
    expect((await answer({ bundle: "audit", question: "seal-mount", choice: "maybe", text: null })).status).toBe(400);
  });
});
