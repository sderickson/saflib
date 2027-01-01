import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";
import { createReviewRouter } from "./index.ts";

/** Branches that land as `saf-dev-site review land` lands them: squashed to a commit per bundle, then merged. */
describe("GET /api/review/landed", () => {
  let lease: DevSiteHttpAppLease;
  let repo: string;
  const git = (...args: string[]) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const head = (ref: string) => git("rev-parse", ref);
  const commit = (file: string, ...message: string[]) => {
    writeFileSync(join(repo, file), `${message[0]}\n`);
    git("add", file);
    git("commit", "-q", ...message.flatMap((m) => ["-m", m]));
  };
  const merge = (branch: string, ...message: string[]) => {
    git("checkout", "-q", "main");
    git("merge", "-q", "--no-ff", branch, ...message.flatMap((m) => ["-m", m]));
  };
  const send = (method: "put" | "post", path: string, body: object) => request(lease.app)[method](`/api/review${path}`).send(body);
  const get = (path: string, query: object = {}) => request(lease.app).get(`/api/review${path}`).query(query);

  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), "dev-site-landed-"));
    git("init", "-q", "-b", "main");
    commit("package.json", "base");
    writeFileSync(join(repo, "package.json"), JSON.stringify({ name: "@fixture/root", private: true }));
    git("commit", "-qam", "package");
    lease = createDevSiteHttpApp({ repo_root: repo, mounts: [{ kind: "router", createRouter: createReviewRouter }] });
  });
  afterAll(() => {
    releaseSlimRouteTest(lease);
    rmSync(repo, { recursive: true, force: true });
  });

  /** Reviews a branch called `topic`, squashes and merges it, and returns what was squashed. */
  async function reviewAndLand(file: string, title: string) {
    git("checkout", "-q", "-B", "topic", "main");
    commit(file, "work in progress");
    const notes = (commits: string) => `# ${title}\n\nWhy.\n\n## Fix: Thing {#thing}\n\nCommits: ${commits}\n\nWhat.\n\n### Question: Keep it? {#keep}\n\n- [x] Yes {#yes}\n- [ ] No {#no}\n`;
    expect((await send("put", "/narrative", { head: "topic", markdown: notes(head("topic")) })).status).toBe(200);
    await send("put", "/answers", { head: "topic", bundle: "thing", question: "keep", choice: "yes", text: `about ${file}` });
    await send("post", "/comments", { head: "topic", bundle: "thing", body: `Nice ${file}` });
    await send("put", "/approval", { head: "topic", approved: true, head_sha: head("topic") });
    const approved = head("topic");
    git("checkout", "-q", "-B", "topic-squashed", "main");
    commit(file, "Thing", `What.\n\nSquashed from 1 commits: ${approved.slice(0, 8)}.`);
    await send("put", "/narrative", { head: "topic-squashed", markdown: notes(head("topic-squashed")) });
    merge("topic-squashed", `${title} (#7)`, "Why.");
    return approved;
  }

  it("keeps each review under its merge, though a later branch takes the name", async () => {
    const approved = await reviewAndLand("one.md", "First");
    const first = (await get("/landed")).body.landed[0];
    expect(first).toMatchObject({ merge: head("main"), base: head("main^1"), head: head("main^2"), title: "First", pull_request: 7, saved: true, questions: 1, comments: 1 });
    expect(first.bundles).toEqual([{ kind: "fix", title: "Thing" }]);

    await reviewAndLand("two.md", "Second");
    const { landed, more } = (await get("/landed", { limit: 1 })).body;
    expect([landed.map((l: { title: string }) => l.title), more]).toEqual([["Second"], true]);

    const { narrative, unassigned } = (await get("/narrative", { base: first.base, head: first.head })).body;
    expect(unassigned).toEqual([]);
    expect(narrative).toMatchObject({ branch: "topic", title: "First", head_sha: first.head, approval: { head: approved } });
    expect(narrative.landed).toEqual({ merge: first.merge, landed_at: first.landed_at, pull_request: 7, saved: true });
    expect(narrative.bundles[0]).toMatchObject({ commits: [first.head], questions: [{ status: "settled", answer: { choice: "yes", text: "about one.md" } }], comments: [{ body: "Nice one.md" }] });
    const bundle = await get("/bundle", { base: first.base, head: first.head, bundle: "thing" });
    expect(bundle.body.files.map((f: { path: string }) => f.path)).toEqual(["one.md"]);
  }, 20_000);

  it("takes no answers or comments on one that landed", async () => {
    const { head: landed, base } = (await get("/landed")).body.landed[0];
    const at = { base, head: landed, bundle: "thing" };
    expect((await send("put", "/answers", { ...at, question: "keep", choice: "no", text: null })).status).toBe(404);
    expect((await send("post", "/comments", { ...at, body: "Late" })).status).toBe(404);
  });

  it("shows what the commits say when there are no notes", async () => {
    git("checkout", "-q", "-b", "old", "main");
    commit("old.md", "Old work", "How it works.\n\nCo-Authored-By: Someone <s@example.com>");
    merge("old", "Merge pull request #3 from me/old", "Old things\n\nAbout them.");
    const landed = (await get("/landed")).body.landed[0];
    expect(landed).toMatchObject({ title: "Old things", pull_request: 3, saved: false, approved_at: null, bundles: [{ kind: null, title: "Old work" }] });
    const { narrative } = (await get("/narrative", { base: landed.base, head: landed.head })).body;
    expect(narrative).toMatchObject({ title: "Old things", overview: "About them.", approval: null, landed: { saved: false } });
    expect(narrative.bundles).toMatchObject([{ kind: null, title: "Old work", summary: "How it works.", commits: [landed.head], questions: [] }]);
    expect((await get("/export", { base: landed.base, head: landed.head })).body.markdown).toContain("## Old work");
  });

  it("refuses a repository it doesn't have", async () => {
    expect((await get("/landed", { repo: "@nope" })).body.code).toBe("UNKNOWN_REPO");
    expect((await get("/landed")).body.repos).toEqual([]);
  });
});
