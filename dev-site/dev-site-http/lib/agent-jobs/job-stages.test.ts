import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import request from "supertest";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import { releaseSlimRouteTest } from "#test/slim-route-test.ts";
import { createAgentJobsRouter } from "../../handlers/agent-jobs/index.ts";
import { createReviewRouter } from "../../handlers/review/index.ts";
import { createDevSiteHttpApp, type DevSiteHttpAppLease } from "../../http.ts";

let root: string;
let repo: string;
let lease: DevSiteHttpAppLease;
const branch = "agent/store-1";
let deployments: Awaited<ReturnType<RunnerClient["deployments"]>>["deployments"] = [];
let running: object = { current: null, deploys: [] };
const production = createServer((_req, res) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(running)));
const runner = new RunnerClient("/nowhere");

const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: repo, encoding: "utf8" }).trim();
const commitFile = (name: string) => {
  writeFileSync(path.join(repo, name), name);
  git("add", name);
  git("commit", "-q", "-m", name);
  return git("rev-parse", "HEAD");
};
const listed = async () => (await request(lease.app).get("/api/agent-jobs")).body;
const stage = async () => (await request(lease.app).get("/api/agent-jobs")).body.jobs[0].stage;

beforeAll(async () => {
  root = mkdtempSync(path.join(tmpdir(), "job-stages-"));
  repo = path.join(root, "store");
  execFileSync("git", ["init", "-q", "-b", "main", repo]);
  commitFile("base");
  git("update-ref", "refs/remotes/origin/main", "main");
  const products = path.join(root, "products");
  mkdirSync(products);
  renameSync(path.join(repo, ".git"), path.join(products, "store"));
  writeFileSync(path.join(repo, ".git"), `gitdir: ${path.join(products, "store")}\n`);
  await new Promise<void>((resolve) => production.listen(0, "127.0.0.1", resolve));
  const api = `http://127.0.0.1:${(production.address() as AddressInfo).port}`;
  const opsDir = path.join(root, "ops");
  mkdirSync(opsDir);
  writeFileSync(path.join(opsDir, "products.json"), JSON.stringify({ products: [{ id: "shop", name: "Shop", repo: "store", api, admin: null }] }));
  writeFileSync(path.join(opsDir, "shop.json"), JSON.stringify({ api, token: "t", expires_at: "2999-01-01T00:00:00.000Z" }));
  const job = { id: "store-1", target: "store", title: "Fix it", branch, model: "claude-opus-5-6", status: "idle" as const, created_at: "2026-01-02T00:00:00.000Z", fetched_commit: null, memory_mb: null, turn_failed: false, run: null, proposals: null, deleted_at: null };
  runner.list = async () => ({ deleted: [], jobs: [job], targets: [{ id: "store", name: "store", products: [{ id: "shop", name: "Shop" }], stacks: [], saflib: null }] });
  runner.landings = async () => ({ landings: [] });
  runner.deployments = async () => ({ deployments });
  lease = createDevSiteHttpApp({
    repo_root: repo,
    products_dir: products,
    ops_dir: opsDir,
    runner,
    mounts: [createAgentJobsRouter, createReviewRouter].map((createRouter) => ({ kind: "router" as const, createRouter })),
  });
});
afterAll(() => {
  production.close();
  releaseSlimRouteTest(lease);
  rmSync(root, { recursive: true, force: true });
});

it("follows a branch from nothing to production, however it's merged", async () => {
  expect((await stage()).name).toBe("reply");
  git("checkout", "-q", "-b", branch);
  const first = commitFile("one");
  commitFile("two");
  expect((await stage()).name).toBe("review");

  const markdown = `# Work\n\nWhy.\n\n## Fix: Thing\n\nCommits: ${first.slice(0, 8)}\n\nWhat.\n`;
  await request(lease.app).put("/api/review/narrative").send({ repo: "@store", head: branch, markdown });
  const approval = { repo: "@store", head: branch, approved: true, head_sha: git("rev-parse", "HEAD") };
  expect((await request(lease.app).put("/api/review/approval").send(approval)).status).toBe(200);
  expect((await stage()).name).toBe("land");

  // Tried out in production first.
  const head = git("rev-parse", "HEAD");
  running = { current: { started_at: "2026-01-02", release_commit_root: head }, deploys: [] };
  const deployed = { target: "store", branch, status: "deployed" as const, comparison: null, plan: null, log: "", commit: head, same: [], compared_at: null, ended_at: new Date(Date.now() + 1).toISOString() };
  deployments = [deployed];
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(await stage()).toEqual({ name: "land", detail: "Running in Shop, without having landed." });
  running = { current: null, deploys: [] };
  deployments = [{ ...deployed, ended_at: new Date(Date.now() + 1).toISOString() }];
  await new Promise((resolve) => setTimeout(resolve, 5));

  // Squashed and merged on GitHub, after something else landed there: none of its own commits are on main.
  const squash = git("commit-tree", "-p", "main", "-m", "Work", "HEAD^{tree}");
  git("checkout", "-q", "main");
  commitFile("other");
  git("merge", "-q", "--no-ff", "-m", "Merge", squash);
  expect((await stage()).name).toBe("land");
  git("update-ref", "refs/remotes/origin/main", "main");
  expect(await stage()).toEqual({ name: "deploy", detail: null });

  // Put out from a checkout with other changes in it, after an older deploy.
  running = { current: { started_at: "2026-01-03", release_commit_root: `${git("rev-parse", "main")}-dirty` }, deploys: [{ started_at: "2026-01-02", commit_root: first }] };
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 61_000 });
  expect(await stage()).toEqual({ name: "done", detail: "Running in Shop." });
  vi.useRealTimers();

  // More work on the branch isn't landed with it.
  git("checkout", "-q", branch);
  commitFile("three");
  expect((await stage()).name).toBe("review");
});

it("lists branches under review that aren't a job's, until they're done", async () => {
  const branches = async () => (await listed()).branches;
  expect(await branches()).toEqual([]); // The job's own has notes.
  git("checkout", "-q", "-b", "mine", "main");
  const head = commitFile("mine");
  expect(await branches()).toEqual([]);
  const markdown = `# My work\n\nWhy.\n\n## Fix: Thing\n\nCommits: ${head.slice(0, 8)}\n\nWhat.\n`;
  await request(lease.app).put("/api/review/narrative").send({ repo: "@store", head: "mine", markdown });
  // As publishing it for a PR does.
  git("branch", "mine-squashed");
  await request(lease.app).put("/api/review/narrative").send({ repo: "@store", head: "mine-squashed", markdown });
  expect(await branches()).toEqual([{ id: "store:mine", target: "store", branch: "mine", title: "My work", head, stage: { name: "review", detail: null } }]);

  git("update-ref", "refs/remotes/origin/main", head);
  git("update-ref", "refs/heads/main", head);
  expect((await branches())[0].stage.name).toBe("deploy");
  // Shop says it runs an older commit, and deploying found it no different from this one.
  const ended_at = new Date(0).toISOString();
  const other = git("rev-parse", "main~1");
  running = { current: { started_at: "2026-01-04", release_commit_root: other }, deploys: [] };
  deployments = [{ target: "store", branch: null, status: "deployed", comparison: null, plan: null, log: "", commit: head, same: [other], compared_at: null, ended_at }];
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 130_000 });
  expect((await branches())[0].stage).toEqual({ name: "done", detail: "Running in Shop." });
  vi.useRealTimers();
});

it("sees that a product runs it, deployed from here or not", async () => {
  git("checkout", "-q", "-b", "again", "main");
  const head = commitFile("again");
  await request(lease.app).put("/api/review/narrative").send({ repo: "@store", head: "again", markdown: `# Again\n\nWhy.\n\n## Fix: Thing\n\nCommits: ${head.slice(0, 8)}\n\nWhat.\n` });
  git("update-ref", "refs/remotes/origin/main", head);
  const branches = async () => (await listed()).branches;
  const again = async () => (await branches()).find((listed: { branch: string }) => listed.branch === "again").stage.name;
  expect(await again()).toBe("deploy");
  running = { current: { started_at: "2026-01-04", release_commit_root: head }, deploys: [] };
  vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 200_000 });
  expect(await again()).toBe("done");
  vi.useRealTimers();
});
