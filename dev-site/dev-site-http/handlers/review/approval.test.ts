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

describe("PUT /api/review/approval", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;

  const commit = (file: string) => {
    writeFileSync(join(repo, file), `${file}\n`);
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", file]);
    return git(repo, ["rev-parse", "HEAD"]);
  };
  const approve = (head_sha: string, approved = true) =>
    request(lease.app).put("/api/review/approval").send({ base: "main", head: "feature", approved, head_sha });
  const narrative = async () => (await request(lease.app).get("/api/review/narrative?base=main&head=feature")).body.narrative;

  beforeAll(async () => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-approval-"));
    git(repo, ["init", "-b", "main"]);
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "@fixture/root", private: true }));
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "base"]);
    git(repo, ["checkout", "-b", "feature"]);
    const first = commit("x.txt");
    lease = createDevSiteHttpApp({ repo_root: repo, mainRef: "main", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
    const markdown = `# Branch\n\nWhy.\n\n## Feature: X {#x}\n\nCommits: ${first.slice(0, 8)}\n\nAdds x.\n`;
    expect((await request(lease.app).put("/api/review/narrative").send({ markdown, base: "main", head: "feature" })).status).toBe(200);
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  it("approves the head the reviewer saw, and shows it on the narrative", async () => {
    const before = await narrative();
    expect(before.approval).toBeNull();
    const res = await approve(before.head_sha);
    expect(res.status).toBe(200);
    expect(res.body.approval.head).toBe(before.head_sha);
    expect((await narrative()).approval.head).toBe(before.head_sha);
  });

  it("refuses an approval of a head the branch has moved past, and keeps the old one (no longer current)", async () => {
    const seen = (await narrative()).head_sha;
    const next = commit("y.txt");
    const res = await approve(seen);
    expect(res.status).toBe(409);
    const after = await narrative();
    expect(after.head_sha).toBe(next);
    expect(after.approval.head).toBe(seen);
    expect((await approve(next)).status).toBe(200);
  });

  it("withdraws the approval", async () => {
    const res = await approve("", false);
    expect(res.status).toBe(200);
    expect(res.body.approval).toBeNull();
    expect((await narrative()).approval).toBeNull();
  });
});
