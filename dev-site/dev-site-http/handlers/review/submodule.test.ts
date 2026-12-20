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
const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }).trim();

/** A product whose framework is a submodule at `lib`, both on branch `feature`. */
describe("review routes for a submodule (?repo=)", () => {
  let lease: DevSiteHttpAppLease;
  let root: string;
  let libCommit: string;
  let productCommit: string;

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), "dev-site-review-sub-"));
    const libOrigin = join(root, "lib-origin");
    const product = join(root, "product");
    git(root, ["init", "-q", "-b", "main", libOrigin]);
    writeFileSync(join(libOrigin, "readme.md"), "lib\n");
    git(libOrigin, ["add", "."]);
    git(libOrigin, ["commit", "-q", "-m", "lib base"]);
    git(root, ["init", "-q", "-b", "main", product]);
    git(product, ["-c", "protocol.file.allow=always", "submodule", "add", "-q", libOrigin, "lib"]);
    git(product, ["commit", "-q", "-m", "product base"]);
    const lib = join(product, "lib");
    git(lib, ["checkout", "-q", "-b", "feature"]);
    writeFileSync(join(lib, "readme.md"), "lib, changed\n");
    git(lib, ["commit", "-q", "-am", "lib change"]);
    libCommit = git(lib, ["rev-parse", "HEAD"]);
    git(product, ["checkout", "-q", "-b", "feature"]);
    writeFileSync(join(product, "app.md"), "app\n");
    git(product, ["add", "app.md", "lib"]);
    git(product, ["commit", "-q", "-m", "product change"]);
    productCommit = git(product, ["rev-parse", "HEAD"]);
    lease = createDevSiteHttpApp({ repo_root: product, mainRef: "main", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(root, { recursive: true, force: true });
  });

  const narrative = (title: string, commit: string) => `# ${title}\n\nWhy.\n\n## Feature: Thing {#thing}\n\nCommits: ${commit.slice(0, 8)}\n\nWhat.\n`;

  it("defaults to each repo's own main branch, then the base its narrative was saved with", async () => {
    const product = join(root, "product");
    git(product, ["branch", "-m", "main", "trunk"]);
    const trunk = createDevSiteHttpApp({ repo_root: product, mainRef: "trunk", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
    try {
      const base = async (query: string) => (await request(trunk.app).get(`/api/review${query}`)).body.review?.base.ref;
      expect(await base("")).toBe("trunk");
      expect(await base("?repo=lib")).toBe("main");

      const put = await request(trunk.app)
        .put("/api/review/narrative")
        .send({ markdown: narrative("Product work", productCommit), base: "trunk~0" });
      expect(put.status).toBe(200);
      expect(await base("")).toBe("trunk~0");
    } finally {
      releaseSlimRouteTest(trunk);
      git(product, ["branch", "-m", "trunk", "main"]);
    }
  });

  it("keeps each repo's narrative for the same branch name apart", async () => {
    const lib = await request(lease.app).put("/api/review/narrative").send({ markdown: narrative("Lib work", libCommit), repo: "lib" });
    expect(lib.status).toBe(200);
    expect(lib.body.narrative.branch).toBe("feature");
    const product = await request(lease.app).put("/api/review/narrative").send({ markdown: narrative("Product work", productCommit) });
    expect(product.status).toBe(200);

    expect((await request(lease.app).get("/api/review/narrative?repo=lib")).body.narrative.title).toBe("Lib work");
    const own = (await request(lease.app).get("/api/review/narrative")).body;
    expect(own.narrative.title).toBe("Product work");
    expect(own.submodules).toEqual(["lib"]);
  });

  it("lists a submodule bundle's files from the submodule", async () => {
    const res = await request(lease.app).get("/api/review/bundle?repo=lib&bundle=thing");
    expect(res.status).toBe(200);
    expect(res.body.files).toMatchObject([{ path: "readme.md", status: "modified", added_lines: 1, removed_lines: 1 }]);
  });

  it("refuses a repo that isn't a submodule", async () => {
    const res = await request(lease.app).get("/api/review/narrative?repo=..%2F..%2Fetc");
    expect(res.status).toBe(400);
  });
});
