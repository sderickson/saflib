import {
  beforeAll,
  afterAll,
  describe,
  it,
  expect,
} from "vitest";
import request from "supertest";
import { mkdtempSync, rmSync, symlinkSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { createRepoRouter } from "./index.ts";
import { createDevSiteHttpApp } from "../../http.ts";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import type { DevSiteHttpAppLease } from "../../http.ts";

function git(repo_root: string, args: string[]): string {
  return execFileSync("git", args, {
    cwd: repo_root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Test",
      GIT_AUTHOR_EMAIL: "test@example.com",
      GIT_COMMITTER_NAME: "Test",
      GIT_COMMITTER_EMAIL: "test@example.com",
    },
  }).trim();
}

describe("repo routes", () => {
  let lease: DevSiteHttpAppLease;
  let repo_root: string;
  let headHash: string;

  beforeAll(() => {
    repo_root = mkdtempSync(join(tmpdir(), "dev-site-repo-route-"));
    git(repo_root, ["init"]);
    git(repo_root, ["checkout", "-b", "main"]);
    mkdirSync(join(repo_root, "docs"));
    mkdirSync(join(repo_root, "src"));
    writeFileSync(join(repo_root, "docs/guide.md"), "# Guide\n");
    writeFileSync(join(repo_root, "docs/notes.txt"), "notes\n");
    writeFileSync(join(repo_root, "src/a.ts"), "export const a = 1;\n");
    writeFileSync(join(repo_root, "README.md"), "hello\n");
    git(repo_root, ["add", "."]);
    git(repo_root, ["commit", "-m", "init"]);
    headHash = git(repo_root, ["rev-parse", "HEAD"]);

    lease = createDevSiteHttpApp({
      repo_root,
      mainRef: "main",
      mounts: [{ kind: "router", createRouter: createRepoRouter }],
    });
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo_root, { recursive: true, force: true });
  });

  it("GET /api/repo/files lists blobs at ref", async () => {
    const response = await request(lease.app)
      .get("/api/repo/files")
      .query({ ref: headHash });
    expect(response.status).toBe(200);
    const paths = response.body.files.map((f: { path: string }) => f.path).sort();
    expect(paths).toEqual([
      "README.md",
      "docs/guide.md",
      "docs/notes.txt",
      "src/a.ts",
    ]);
    for (const f of response.body.files) {
      expect(f.blob_hash).toMatch(/^[0-9a-f]{40}$/);
    }
  });

  it("GET /api/repo/files filters by prefix and ext", async () => {
    const byPrefix = await request(lease.app)
      .get("/api/repo/files")
      .query({ ref: headHash, prefix: "docs" });
    expect(byPrefix.status).toBe(200);
    expect(
      byPrefix.body.files.map((f: { path: string }) => f.path).sort(),
    ).toEqual(["docs/guide.md", "docs/notes.txt"]);

    const byExt = await request(lease.app)
      .get("/api/repo/files")
      .query({ ref: headHash, ext: ".md" });
    expect(byExt.status).toBe(200);
    expect(
      byExt.body.files.map((f: { path: string }) => f.path).sort(),
    ).toEqual(["README.md", "docs/guide.md"]);

    const byBoth = await request(lease.app)
      .get("/api/repo/files")
      .query({ ref: headHash, prefix: "docs", ext: ".md,.txt" });
    expect(byBoth.status).toBe(200);
    expect(
      byBoth.body.files.map((f: { path: string }) => f.path).sort(),
    ).toEqual(["docs/guide.md", "docs/notes.txt"]);
  });

  it("GET /api/repo/file returns utf8 content", async () => {
    const response = await request(lease.app)
      .get("/api/repo/file")
      .query({ ref: headHash, path: "docs/guide.md" });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      path: "docs/guide.md",
      content: "# Guide\n",
    });
  });

  it("GET /api/repo/file prefers working tree at HEAD", async () => {
    writeFileSync(join(repo_root, "docs/guide.md"), "# Guide (edited)\n");
    writeFileSync(join(repo_root, "docs/new-readme.md"), "# New\n");
    const edited = await request(lease.app)
      .get("/api/repo/file")
      .query({ ref: headHash, path: "docs/guide.md" });
    expect(edited.status).toBe(200);
    expect(edited.body.content).toBe("# Guide (edited)\n");

    const created = await request(lease.app)
      .get("/api/repo/file")
      .query({ ref: "HEAD", path: "docs/new-readme.md" });
    expect(created.status).toBe(200);
    expect(created.body.content).toBe("# New\n");

    // Restore for other tests / cleanup cleanliness
    writeFileSync(join(repo_root, "docs/guide.md"), "# Guide\n");
  });

  it("GET /api/repo/file never serves ignored files, git's own, or links to them", async () => {
    writeFileSync(join(repo_root, ".gitignore"), ".env\nprivate/\n");
    writeFileSync(join(repo_root, ".env"), "TOKEN=secret\n");
    mkdirSync(join(repo_root, "private"));
    writeFileSync(join(repo_root, "private/key.txt"), "secret\n");
    symlinkSync("../.env", join(repo_root, "docs/env.md"));
    symlinkSync("../private", join(repo_root, "docs/linked"));
    symlinkSync("/etc/hosts", join(repo_root, "docs/hosts.md"));
    symlinkSync("guide.md", join(repo_root, "docs/alias.md"));
    const get = (path: string) => request(lease.app).get("/api/repo/file").query({ ref: "HEAD", path });

    for (const path of [".env", "./.env", "docs/../.env", "private/key.txt", ".git/config", "docs/env.md", "docs/linked/key.txt", "docs/hosts.md", "docs", "../outside.txt"]) {
      const response = await get(path);
      expect(response.status, path).toBe(404);
      expect(JSON.stringify(response.body), path).not.toContain("secret");
    }
    expect((await get("docs/alias.md")).body.content).toBe("# Guide\n");

    const listed = await request(lease.app).get("/api/repo/files").query({ ref: "HEAD", prefix: "docs", content: true }).expect(200);
    expect(JSON.stringify(listed.body)).not.toContain("secret");

    for (const f of ["docs/env.md", "docs/linked", "docs/hosts.md", "docs/alias.md", ".env", ".gitignore"]) rmSync(join(repo_root, f));
    rmSync(join(repo_root, "private"), { recursive: true });
  });

  it("GET /api/repo/file returns 404 when missing", async () => {
    const response = await request(lease.app)
      .get("/api/repo/file")
      .query({ ref: headHash, path: "missing.md" });
    expect(response.status).toBe(404);
  });

  it("GET /api/repo/diff returns scoped git diff text", async () => {
    writeFileSync(join(repo_root, "src/a.ts"), "export const a = 2;\n");
    git(repo_root, ["add", "src/a.ts"]);
    execFileSync("git", ["commit", "-m", "bump a"], {
      cwd: repo_root,
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "Test",
        GIT_AUTHOR_EMAIL: "test@example.com",
        GIT_COMMITTER_NAME: "Test",
        GIT_COMMITTER_EMAIL: "test@example.com",
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    const head2 = git(repo_root, ["rev-parse", "HEAD"]);
    const response = await request(lease.app)
      .get("/api/repo/diff")
      .query({ base: headHash, head: head2, prefix: "src" });
    expect(response.status).toBe(200);
    expect(response.body.truncated).toBe(false);
    expect(response.body.diff).toContain("src/a.ts");

    const scoped = { base: headHash, head: head2, prefix: "src/a.ts" };
    const only = await request(lease.app).get("/api/repo/diff").query({ ...scoped, commits: head2 }).expect(200);
    expect(only.body.diff).toContain("+export const a = 2;");
    const none = await request(lease.app).get("/api/repo/diff").query({ ...scoped, commits: headHash }).expect(200);
    expect(none.body.diff).toBe("");
    await request(lease.app).get("/api/repo/diff").query({ base: headHash, head: head2, commits: head2 }).expect(400);
  });
});
