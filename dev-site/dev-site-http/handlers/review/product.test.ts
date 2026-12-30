import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createReviewRouter } from "./index.ts";

const git = (cwd: string, ...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "protocol.file.allow=always", ...args], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

/** A product with a submodule at `lib`, of which the dev site has only the git directory. */
describe("review routes for a product (?repo=@shop)", () => {
  let lease: DevSiteHttpAppLease;
  let root: string;
  let commit: string;
  const branch = "agent/shop-1";

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), "dev-site-review-product-"));
    const [own, libOrigin, shop, products] = ["own", "lib-origin", "shop", "products"].map((d) => join(root, d)) as [string, string, string, string];
    for (const repo of [own, libOrigin, shop]) {
      git(root, "init", "-q", "-b", "main", repo);
      git(repo, "commit", "-q", "--allow-empty", "-m", "base");
    }
    git(shop, "submodule", "add", "-q", libOrigin, "lib");
    git(shop, "commit", "-q", "-m", "lib");
    git(shop, "checkout", "-q", "-b", branch);
    writeFileSync(join(shop, "app.md"), "app\n");
    git(shop, "add", "app.md");
    git(shop, "commit", "-q", "-m", "shop change");
    commit = git(shop, "rev-parse", "HEAD");
    git(shop, "checkout", "-q", "main");
    mkdirSync(products);
    cpSync(join(shop, ".git"), join(products, "shop"), { recursive: true });
    rmSync(shop, { recursive: true });
    // As in the dev site's container, where git defaults to its own repository.
    vi.stubEnv("GIT_DIR", join(own, ".git"));
    vi.stubEnv("GIT_WORK_TREE", own);
    lease = createDevSiteHttpApp({ repo_root: own, products_dir: products, mounts: [{ kind: "router", createRouter: createReviewRouter }] });
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    releaseSlimRouteTest(lease);
    rmSync(root, { recursive: true, force: true });
  });

  const get = (path: string, query: object) => request(lease.app).get(`/api/review${path}`).query(query);

  it("reviews a branch and its submodules from the git directory alone", async () => {
    const markdown = `# Shop work\n\nWhy.\n\n## Fix: Thing\n\nCommits: ${commit.slice(0, 8)}\n\nWhat.\n`;
    const saved = await request(lease.app).put("/api/review/narrative").send({ repo: "@shop", head: branch, markdown });
    expect(saved.status).toBe(200);
    const { body } = await get("/narrative", { repo: "@shop", head: branch });
    expect(body.narrative.title).toBe("Shop work");
    // Only what has the branch: there'd be nothing to ask of the others.
    expect(body.submodules).toEqual([]);
    expect((await get("/narrative", { repo: "@shop", head: "main" })).body.submodules).toEqual(["@shop/lib"]);
    const items = await get("/bundle", { repo: "@shop", head: branch, bundle: "thing" });
    expect(items.status).toBe(200);
    expect(JSON.stringify(items.body.files)).toContain("app.md");
    const review = await get("", { repo: "@shop", head: branch });
    expect(review.body.review.commits.map((c: { subject: string }) => c.subject)).toEqual(["shop change"]);
    expect((await get("", { repo: "@shop/lib", head: "main" })).status).toBe(200);
  });

  it.each(["@blog", "@../own", "@shop/other", "@shop/../../own"])("refuses %s", async (repo) => {
    expect((await get("", { repo, head: "main" })).body.code).toBe("UNKNOWN_REPO");
  });
});
