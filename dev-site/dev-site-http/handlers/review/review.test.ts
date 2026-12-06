import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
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
function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"] }).trim();
}
function write(root: string, files: Record<string, string>) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

describe("review routes", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-review-"));
    git(repo, ["init", "-b", "main"]);
    write(repo, {
      "package.json": JSON.stringify({ name: "@fixture/root", private: true }),
      "a/package.json": JSON.stringify({ name: "@fixture/a", exports: { ".": "./index.ts" } }),
      "a/index.ts": 'export * from "./lib.ts";\n',
      "a/lib.ts": "/** Adds. */\nexport function add(a: number): number { return a; }\n",
      "a/internal.ts": "export const helper = 1;\n",
      "a/lib.test.ts": 'describe("add", () => { it("adds", () => {}); });\n',
    });
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "base"]);
    git(repo, ["checkout", "-b", "feature"]);
    write(repo, {
      "a/lib.ts": "/** Adds. */\nexport function add(a: number, b: number): number { return a + b; }\n",
      "a/lib.test.ts": 'describe("add", () => { it("adds", () => {}); it("adds two", () => {}); });\n',
      "b/package.json": JSON.stringify({ name: "@fixture/b", exports: { ".": "./index.ts" }, dependencies: { "@fixture/a": "*" } }),
      "b/index.ts": 'export * from "./schema.ts";\n',
      "b/schema.ts": 'export const things = sqliteTable("things", {\n  id: text("id").primaryKey(),\n});\n',
      "b/migrations/0001_things.sql": "CREATE TABLE things (id text PRIMARY KEY);\n",
    });
    git(repo, ["add", "."]);
    git(repo, ["commit", "-m", "feature"]);
    lease = createDevSiteHttpApp({ repo_root: repo, mainRef: "main", mounts: [{ kind: "router", createRouter: createReviewRouter }] });
  });

  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  it("GET /api/review summarizes changed packages against the fork point", async () => {
    const res = await request(lease.app).get("/api/review?base=main&head=feature");
    expect(res.status).toBe(200);
    const { review } = res.body;
    type Row = { package_name: string; change: string };
    expect(review.packages.map((p: Row) => [p.package_name, p.change]).sort()).toEqual([
      ["@fixture/a", "changed"],
      ["@fixture/b", "added"],
    ]);
    const a = review.packages.find((p: Row) => p.package_name === "@fixture/a");
    expect(a.counts.interface).toEqual({ added: 0, changed: 1, removed: 0, moved: 0 });
    expect(a.counts.behaviors.added).toBe(1);
    expect(review.distribution.packages_added).toEqual(["@fixture/b"]);
  });

  it("GET /api/review/package lists items with before/after and behaviors", async () => {
    const res = await request(lease.app).get("/api/review/package").query({ base: "main", head: "feature", package: "@fixture/a" });
    expect(res.status).toBe(200);
    const add = res.body.review_package.items.find((i: { id: string }) => i.id === "export:@fixture/a:add");
    expect(add).toMatchObject({
      change: "changed",
      changed: ["contract"],
      section: "interface",
      before: { title: "(a: number): number", entry_points: ["."] },
      after: { title: "(a: number, b: number): number", doc: "Adds." },
    });
    expect(add.behaviors.map((b: { change: string; name: string }) => `${b.change} ${b.name}`)).toEqual(["unchanged add > adds", "added add > adds two"]);

    const b = await request(lease.app).get("/api/review/package").query({ base: "main", head: "feature", package: "@fixture/b" });
    const ids = b.body.review_package.items.map((i: { id: string; section: string }) => `${i.section} ${i.id}`);
    expect(ids).toEqual(
      expect.arrayContaining([
        "data-model table:@fixture/b:things",
        "data-model column:@fixture/b:things.id",
        "data-model migration:@fixture/b:0001_things.sql",
        "dependencies dep:@fixture/b→@fixture/a",
      ]),
    );
  });

  it("stores a narrative, resolves commit prefixes, and serves a bundle's items", async () => {
    const featureCommit = git(repo, ["rev-parse", "feature"]);
    const empty = await request(lease.app).get("/api/review/narrative").query({ base: "main", head: "feature" });
    expect(empty.body).toEqual({ narrative: null, unassigned: [featureCommit], submodules: [] });

    const bad = await request(lease.app)
      .put("/api/review/narrative")
      .send({ base: "main", head: "feature", markdown: "# T\n\n## Feature: X\n\nCommits: deadbeef\n" });
    expect(bad.status).toBe(400);
    expect(bad.body.message).toContain("deadbeef (in x) isn't a commit on this branch");

    const md = `# Add things\n\nWhy.\n\n## Feature: Things table {#things}\n\nCommits: ${featureCommit.slice(0, 8)}\n\nA table for things.\n`;
    const put = await request(lease.app).put("/api/review/narrative").send({ base: "main", head: "feature", markdown: md });
    expect(put.status).toBe(200);
    expect(put.body.narrative).toMatchObject({ branch: "feature", title: "Add things", bundles: [{ slug: "things", commits: [featureCommit] }] });
    expect(put.body.unassigned).toEqual([]);

    const items = await request(lease.app).get("/api/review/bundle").query({ base: "main", head: "feature", bundle: "things" });
    expect(items.body.items.map((i: { id: string }) => i.id)).toEqual(expect.arrayContaining(["table:@fixture/b:things", "export:@fixture/a:add"]));
    expect((await request(lease.app).get("/api/review/bundle").query({ base: "main", head: "feature", bundle: "nope" })).status).toBe(404);
  });

  it("renders the narrative as a PR description, and 404s without one", async () => {
    const featureCommit = git(repo, ["rev-parse", "feature"]);
    // The previous test stored this branch's narrative.
    const exported = await request(lease.app).get("/api/review/export").query({ base: "main", head: "feature" });
    expect(exported.status).toBe(200);
    expect(exported.body.markdown).toContain("# Add things\n\nWhy.\n\n## Feature: Things table\n\nA table for things.");
    expect(exported.body.markdown).toContain(`- \`${featureCommit.slice(0, 8)}\` feature`);
    expect((await request(lease.app).get("/api/review/export").query({ base: "main", head: "main" })).status).toBe(404);
  });

  it("404s for a package the branch didn't change", async () => {
    const res = await request(lease.app).get("/api/review/package").query({ base: "main", head: "feature", package: "@fixture/root" });
    expect(res.status).toBe(404);
  });
});
