import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createReviewRouter } from "./index.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "T", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "T", GIT_COMMITTER_EMAIL: "t@example.com" };
const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }).trim();

describe("POST /api/review/comments", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;

  const comment = (body: Record<string, unknown>) => request(lease.app).post("/api/review/comments").send({ base: "main", head: "feature", ...body });
  const comments = async () =>
    (await request(lease.app).get("/api/review/narrative?base=main&head=feature")).body.narrative.bundles[0].comments as Array<{ id: string; body: string }>;

  beforeAll(async () => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-comments-"));
    git(repo, ["init", "-b", "main"]);
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "@fixture/root", private: true }));
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "base"]);
    git(repo, ["checkout", "-b", "feature"]);
    writeFileSync(join(repo, "x.txt"), "x\n");
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "feature"]);
    const commit = git(repo, ["rev-parse", "HEAD"]);
    lease = createDevSiteHttpApp({ repo_root: repo, mainRef: "main", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
    const markdown = `# Branch\n\nWhy.\n\n## Chore: Ports {#ports}\n\nCommits: ${commit.slice(0, 8)}\n\nWhat.\n`;
    expect((await request(lease.app).put("/api/review/narrative").send({ markdown, base: "main", head: "feature" })).status).toBe(200);
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  it("adds comments, which come back on the bundle oldest first, and keeps them when the narrative is rewritten", async () => {
    const res = await comment({ bundle: "ports", body: "One port is enough." });
    expect(res.status).toBe(200);
    expect(res.body.comment).toMatchObject({ id: expect.any(String), body: "One port is enough." });
    await comment({ bundle: "ports", body: "Second thought." });
    expect((await comments()).map((c) => c.body)).toEqual(["One port is enough.", "Second thought."]);
  });

  it("is a 404 for a bundle the narrative doesn't have", async () => {
    expect((await comment({ bundle: "nope", body: "x" })).status).toBe(404);
  });
});
