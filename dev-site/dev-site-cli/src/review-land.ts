/**
 * Land a branch's published PRs (`saf-dev-site review land`), on the
 * developer's machine with their own git and `gh`: publish (so each PR is
 * the branch's current squash), run the local checks for the repos with
 * changes, wait for CI on every PR, then merge with merge commits,
 * submodules first, repointing the product at each submodule's merge commit
 * (and waiting for its CI again) before merging it. Finally both checkouts
 * go back to the base branch. Nothing merges unless every check passed, and
 * each merge is pinned to the commit that was checked.
 */
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { publishReview, type GhRunner, type PublishedRepo, type ReviewSite } from "./review-publish.ts";

/** A local check: a shell command, run from the repo root, when its repo has changes (`repo` null: any repo). */
export interface LandCheck {
  /** `.` for this repository, a submodule's path, or null for whenever anything lands. */
  repo: string | null;
  command: string;
}

export interface LandOptions {
  repo: string;
  site: ReviewSite;
  submodules?: Record<string, ReviewSite>;
  checks?: LandCheck[];
  remote?: string;
  gh?: GhRunner;
  /** Runs a check; returns whether it passed. Default: the shell, output shown. */
  runCheck?: (command: string, cwd: string) => boolean;
  /** Waits between CI polls. */
  sleep?: (ms: number) => Promise<void>;
  /** How often to poll CI, and how long to wait in all (default 15 s, 60 min). */
  pollMs?: number;
  timeoutMs?: number;
  /** Leave the checkouts where they are afterwards. */
  noCleanup?: boolean;
  log?: (line: string) => void;
}

export interface LandResult {
  /** Each repo's PR that was merged, in order. */
  merged: Array<{ repo: string; url: string; commit: string }>;
}

interface Rollup {
  headRefOid: string;
  statusCheckRollup: Array<{ name?: string; context?: string; status?: string; conclusion?: string | null; state?: string }>;
}

const PASSED = new Set(["SUCCESS", "NEUTRAL", "SKIPPED"]);

const defaultGh: GhRunner = (args, cwd) =>
  execFileSync("gh", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const defaultRunCheck = (command: string, cwd: string) => spawnSync(command, { cwd, shell: true, stdio: "inherit" }).status === 0;

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

/**
 * Waits until the PR's head is `sha` and every check on it has finished;
 * throws if any failed, none appear within a few minutes, or time runs out.
 */
async function waitForChecks(
  gh: GhRunner,
  repo: string,
  pr: { number: number; url: string },
  sha: string,
  opts: { sleep: (ms: number) => Promise<void>; pollMs: number; timeoutMs: number; log: (l: string) => void },
): Promise<void> {
  const started = Date.now();
  let said = "";
  for (;;) {
    const view = JSON.parse(gh(["pr", "view", String(pr.number), "--json", "headRefOid,statusCheckRollup"], repo)) as Rollup;
    const checks = view.statusCheckRollup ?? [];
    const name = (c: Rollup["statusCheckRollup"][number]) => c.name ?? c.context ?? "check";
    const failed = checks.filter((c) => (c.status === "COMPLETED" && !PASSED.has(c.conclusion ?? "")) || ["FAILURE", "ERROR"].includes(c.state ?? ""));
    const pending = checks.filter((c) => (c.status !== undefined && c.status !== "COMPLETED") || c.state === "PENDING" || c.state === "EXPECTED");
    const elapsed = Date.now() - started;
    let state: string;
    if (view.headRefOid !== sha) state = `waiting for GitHub to see ${sha.slice(0, 8)}`;
    else if (failed.length) throw new Error(`CI failed on ${pr.url}: ${failed.map(name).join(", ")}`);
    else if (!checks.length) {
      if (elapsed > 5 * 60_000) throw new Error(`No CI checks appeared on ${pr.url} in 5 minutes`);
      state = "waiting for CI to start";
    } else if (!pending.length) {
      opts.log(`  CI passed on ${pr.url} (${checks.length} checks)`);
      return;
    } else state = `CI running: ${pending.map(name).join(", ")}`;
    if (state !== said) opts.log(`  ${state}`);
    said = state;
    if (elapsed > opts.timeoutMs) throw new Error(`Gave up waiting for CI on ${pr.url}`);
    await opts.sleep(opts.pollMs);
  }
}

/** Merges with a merge commit, only if the PR's head is still `sha`, and deletes its branch. */
function merge(gh: GhRunner, repo: string, pr: { number: number; url: string }, sha: string, log: (l: string) => void) {
  gh(["pr", "merge", String(pr.number), "--merge", "--match-head-commit", sha, "--delete-branch"], repo);
  log(`  Merged ${pr.url}`);
}

const relative = (root: string, r: PublishedRepo) => path.relative(root, r.repo) || ".";

/** Publishes, checks, waits for CI, merges submodules then this repository, and cleans up. */
export async function landReview(options: LandOptions): Promise<LandResult> {
  const log = options.log ?? (() => {});
  const gh = options.gh ?? defaultGh;
  const runCheck = options.runCheck ?? defaultRunCheck;
  const wait = {
    sleep: options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms))),
    pollMs: options.pollMs ?? 15_000,
    timeoutMs: options.timeoutMs ?? 60 * 60_000,
    log,
  };
  const root = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const publish = () =>
    publishReview({ repo: root, site: options.site, submodules: options.submodules, remote: options.remote, gh, log });

  log("Publishing, so each PR is its branch's current squash");
  let published = await publish();
  const open = published.filter((r): r is PublishedRepo & { pr: NonNullable<PublishedRepo["pr"]> } => r.pushed !== "merged" && !!r.pr);
  if (!open.length) {
    log("Nothing to land: every branch is already merged.");
    return { merged: [] };
  }

  const changed = new Set(open.map((r) => relative(root, r)));
  log(`\nLocal checks (changes in ${[...changed].join(", ")})`);
  for (const check of options.checks ?? []) {
    if (check.repo !== null && !changed.has(check.repo)) {
      log(`  Skipped (no changes in ${check.repo}): ${check.command}`);
      continue;
    }
    log(`  ${check.command}`);
    if (!runCheck(check.command, root)) throw new Error(`Local check failed: ${check.command}. Nothing was merged.`);
  }

  log("\nWaiting for CI on every PR before merging any");
  for (const r of open) await waitForChecks(gh, r.repo, r.pr, r.tip, wait);

  const merged: LandResult["merged"] = [];
  const subs = open.filter((r) => r.repo !== root);
  for (const r of subs) {
    log(`\nLanding ${relative(root, r)}`);
    merge(gh, r.repo, r.pr, r.tip, log);
    merged.push({ repo: relative(root, r), url: r.pr.url, commit: r.tip });
  }

  if (open.some((r) => r.repo === root)) {
    if (subs.length) {
      log("\nPointing this repository at the merged submodules");
      published = await publish();
    }
    const own = published[published.length - 1]!;
    if (own.pushed !== "merged" && own.pr) {
      log(`\nLanding ${path.basename(root)}`);
      await waitForChecks(gh, own.repo, own.pr, own.tip, wait);
      merge(gh, own.repo, own.pr, own.tip, log);
      merged.push({ repo: ".", url: own.pr.url, commit: own.tip });
    }
  }

  if (!options.noCleanup) cleanUp(root, [...new Set(published.map((r) => r.repo))], options.remote ?? "origin", log);
  return { merged };
}

/** Each checkout (this repository first) on its remote's default branch, fast-forwarded; dirty ones are left alone. */
function cleanUp(root: string, repos: string[], remote: string, log: (l: string) => void) {
  log("\nBack to the base branch");
  for (const repo of [root, ...repos.filter((r) => r !== root)]) {
    const name = path.relative(root, repo) || path.basename(root);
    const dirty = git(repo, ["status", "--porcelain", "--ignore-submodules"]);
    if (dirty) {
      log(`  ${name}: uncommitted changes; left as is`);
      continue;
    }
    git(repo, ["fetch", "--quiet", remote]);
    const head = spawnSync("git", ["symbolic-ref", "--short", `refs/remotes/${remote}/HEAD`], { cwd: repo, encoding: "utf8" });
    const base = head.status === 0 ? head.stdout.trim().replace(`${remote}/`, "") : "main";
    git(repo, ["checkout", "--quiet", base]);
    git(repo, ["merge", "--quiet", "--ff-only", `${remote}/${base}`]);
    log(`  ${name}: on ${base} at ${git(repo, ["rev-parse", "--short", "HEAD"])}`);
  }
}
