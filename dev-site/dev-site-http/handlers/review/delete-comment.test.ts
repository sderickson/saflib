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

describe("DELETE /api/review/comments/{id}", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;
  let markdown: string;

  const comment = (body: Record<string, unknown>) => request(lease.app).post("/api/review/comments").send({ base: "main", head: "feature", ...body });
  const comments = async () =>
    (await request(lease.app).get("/api/review/narrative?base=main&head=feature")).body.narrative.bundles[0].comments as Array<{ id: string; body: string }>;

  beforeAll(async () => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-delete-comment-"));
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
    markdown = `# Branch\n\nWhy.\n\n## Chore: Ports {#ports}\n\nCommits: ${commit.slice(0, 8)}\n\nWhat.\n`;
    expect((await request(lease.app).put("/api/review/narrative").send({ markdown, base: "main", head: "feature" })).status).toBe(200);
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  it("deletes a comment, and is a 404 the second time", async () => {
    const { id } = (await comment({ bundle: "ports", body: "Delete me." })).body.comment;
    const del = () => request(lease.app).delete(`/api/review/comments/${id}?head=feature`);
    expect((await del()).body.comment).toMatchObject({ id, body: "Delete me." });
    expect((await comments()).some((c) => c.id === id)).toBe(false);
    expect((await del()).status).toBe(404);
  });

  it("deletes one in a repository without a branch of the dev site's main branch's name", async () => {
    const other = createDevSiteHttpApp({ repo_root: repo, mainRef: "trunk", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
    const at = { base: "main", head: "feature" };
    await request(other.app).put("/api/review/narrative").send({ ...at, markdown });
    const { id } = (await request(other.app).post("/api/review/comments").send({ ...at, bundle: "ports", body: "Me too." })).body.comment;
    expect((await request(other.app).delete(`/api/review/comments/${id}?head=feature`)).status).toBe(200);
    releaseSlimRouteTest(other);
  });
});
