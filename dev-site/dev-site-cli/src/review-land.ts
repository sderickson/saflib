/**
 * Land a branch's published PRs (`saf-dev-site review land`), on the
 * developer's machine with their own git and `gh`: publish (so each PR is
 * the branch's current squash), check each squash merges cleanly into its
 * base (GitHub runs no CI on a conflicting PR), run the local checks for the repos with
 * changes, wait for CI on every PR, then push a merge commit for each,
 * submodules first, repointing the product at each submodule's merge commit
 * (and waiting for its CI again, unless the merge has exactly the files CI
 * checked) before merging it. Finally both checkouts
 * go back to the base branch. Nothing merges unless every check passed, and
 * each merge is pinned to the commit that was checked.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { withoutGithubToken } from "./github-token.ts";
import { appendFileSync } from "node:fs";
import path from "node:path";
import type { LandStep } from "@saflib/dev-site-runner/lib/land-messages";
import { KEY_REFUSED, keyRefused, landStep, publishReview, type GhRunner, type PublishedRepo, type ReviewSite } from "./review-publish.ts";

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
  /**
   * Asked when a PR's CI fails, no checks appear, or the wait runs out:
   * `retry` waits again, for jobs the developer has re-run on GitHub (the
   * token here can't), `skip` goes on as if CI passed, `quit` stops with nothing
   * merged. Default: quit.
   */
  onCiFailure?: (failure: CiFailure) => Promise<CiFailureChoice>;
  /**
   * Before merging anything, wait until the reviewer has approved each
   * repo's branch on the Review page at the head that was published (an
   * approval from before later commits doesn't count). `notify` gets a
   * message when the wait starts and again every `renotifyMs` (default 10
   * min) while it goes on. Omitted: no approval needed.
   */
  approval?: { notify: (message: string) => void; renotifyMs?: number };
  /**
   * Waits for the developer's yes before each push: of a branch, then of its
   * merge once CI has passed. Each uses their SSH key, whose own prompt
   * doesn't say what for and doesn't wait long. Omitted: pushes straight away.
   */
  confirm?: (step: LandStep) => Promise<void>;
  log?: (line: string) => void;
  /** The clock, in ms (tests pass a fake). */
  now?: () => number;
}

/** Someone merged a PR on GitHub that was waiting to be landed. */
export class MergedElsewhereError extends Error {}

/** What went wrong with a PR's CI, for {@link LandOptions.onCiFailure}. */
export interface CiFailure {
  /** The PR's URL. */
  url: string;
  /** What happened: `CI failed on <url>: smoke-test`, and so on. */
  message: string;
  /** The checks that failed (empty when none appeared or time ran out). */
  failed: string[];
}

/** An answer to a CI failure: wait again, merge anyway, or stop. */
export type CiFailureChoice = "retry" | "skip" | "quit";

export interface LandResult {
  /** Each repo's PR that was merged, in order. */
  merged: Array<{ repo: string; url: string; commit: string }>;
  /** How long each step took, in order. */
  timings: LandTiming[];
}

/** One step of a land and how long it took. */
export interface LandTiming {
  step: string;
  ms: number;
}

/** `95000` → `1m 35s`. */
export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
}

/** Times a land's steps: `start` ends the previous step and begins the next. */
function stepTimer(now: () => number) {
  const timings: LandTiming[] = [];
  let current: { step: string; at: number } | null = null;
  const end = () => {
    if (current) timings.push({ step: current.step, ms: now() - current.at });
    current = null;
  };
  return {
    timings,
    start(step: string) {
      end();
      current = { step, at: now() };
    },
    end,
  };
}

/**
 * Prints where a land's time went, and appends it to `.git/saf-land-timings.jsonl`
 * (one JSON line per land) so slow steps can be compared across lands.
 */
function reportTimings(root: string, timings: LandTiming[], outcome: string, log: (line: string) => void): void {
  if (!timings.length) return;
  const total = timings.reduce((sum, t) => sum + t.ms, 0);
  log(`\nTime: ${timings.map((t) => `${t.step} ${formatDuration(t.ms)}`).join(" · ")} · total ${formatDuration(total)}`);
  try {
    const gitDir = git(root, ["rev-parse", "--absolute-git-dir"]);
    appendFileSync(
      path.join(gitDir, "saf-land-timings.jsonl"),
      JSON.stringify({ at: new Date().toISOString(), outcome, total_ms: total, timings }) + "\n",
    );
  } catch {
    // The record is a convenience; a land doesn't fail over it.
  }
}

/** One check on a commit: a GitHub Actions job, or a commit status. */
interface Check {
  name: string;
  outcome: "pending" | "passed" | "failed";
  /** The GitHub Actions run a job belongs to. */
  runId?: string;
}

const PASSED = new Set(["success", "neutral", "skipped"]);

/** JSON lines (`gh api --paginate --jq '.[]'` output) as values. */
const lines = <T>(out: string): T[] =>
  out
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as T);

interface Run {
  id: number;
  name: string;
  status: string;
  conclusion: string | null;
}

const outcomeOf = ({ status, conclusion }: Pick<Run, "status" | "conclusion">): Check["outcome"] =>
  status !== "completed" ? "pending" : PASSED.has(conclusion ?? "") ? "passed" : "failed";

/** A run's jobs, and the run itself when they don't tell how it stands: some haven't started, or it failed without any. */
function checksOfRun(gh: GhRunner, repo: string, run: Run): Check[] {
  const runId = String(run.id);
  const jobs = lines<Pick<Run, "name" | "status" | "conclusion">>(
    gh(["api", "--paginate", `repos/{owner}/{repo}/actions/runs/${runId}/jobs`, "--jq", ".jobs[] | {name, status, conclusion}"], repo),
  ).map((job): Check => ({ name: job.name, outcome: outcomeOf(job), runId }));
  const own = outcomeOf(run);
  return own === "passed" || jobs.some(({ outcome }) => outcome === own) ? jobs : [...jobs, { name: run.name, outcome: own, runId }];
}

/**
 * The checks on commit `sha`: its GitHub Actions jobs and its commit
 * statuses. Not its check runs, which a fine-grained token can't read, nor
 * the PR's `statusCheckRollup`: GitHub takes that from the PR's last commit
 * by date, and a squash branch's commits keep their bundles' dates, so the
 * head isn't always last.
 */
function checksOn(gh: GhRunner, repo: string, sha: string): Check[] {
  const runs = lines<Run>(gh(["api", "--paginate", `repos/{owner}/{repo}/actions/runs?head_sha=${sha}`, "--jq", ".workflow_runs[] | {id, name, status, conclusion}"], repo));
  const statuses = lines<{ context: string; state: string }>(
    gh(["api", "--paginate", `repos/{owner}/{repo}/commits/${sha}/statuses`, "--jq", ".[] | {context, state}"], repo),
  );
  // Statuses come newest first; a context's latest is the one that counts.
  const latest = new Map<string, string>();
  for (const s of statuses) if (!latest.has(s.context)) latest.set(s.context, s.state);
  return [
    ...runs.flatMap((run) => checksOfRun(gh, repo, run)),
    ...[...latest].map(([name, state]): Check => ({
      name,
      outcome: state === "pending" ? "pending" : state === "success" ? "passed" : "failed",
    })),
  ];
}

const defaultGh: GhRunner = (args, cwd) =>
  execFileSync("gh", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const defaultRunCheck = (command: string, cwd: string) => spawnSync(command, { cwd, shell: true, stdio: "inherit", env: withoutGithubToken(process.env) }).status === 0;

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

/** Enough to have the error in it, without crowding out the rest of what landing said. */
const MAX_CI_LOG = 12_000;

/**
 * The end of what a run's failed steps printed, for whoever fixes it: they
 * may have no way to see it on GitHub. Null when it can't be read.
 */
function failedLog(gh: GhRunner, repo: string, runId: string): string | null {
  try {
    // Each line starts with its job, its step and the time.
    const said = gh(["run", "view", runId, "--log-failed"], repo).split("\n").map((line) => line.replace(/^[^\t]*\t[^\t]*\t\uFEFF?\S+Z ?/, "").replace(ANSI, ""));
    return said.join("\n").trim().slice(-MAX_CI_LOG) || null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line no-control-regex
const ANSI = /\x1b\[[\d;]*m/g;

/**
 * Waits until the PR's head is `sha` and every check on that commit has finished.
 * When any failed, none appear within a few minutes, or time runs out, asks
 * `onFailure` (default: quit, which throws). Retry waits again, for jobs the
 * developer has re-run on GitHub; skip returns as if CI passed. Returns the
 * names of what passed: none when skipped.
 */
async function waitForChecks(
  gh: GhRunner,
  repo: string,
  pr: { number: number; url: string },
  sha: string,
  opts: {
    sleep: (ms: number) => Promise<void>;
    pollMs: number;
    timeoutMs: number;
    log: (l: string) => void;
    onFailure: (failure: CiFailure) => Promise<CiFailureChoice>;
  },
): Promise<string[]> {
  let started = Date.now();
  let said = "";
  // Checks just re-run: GitHub may report their old failure until the new run
  // registers, so they don't count as failed until seen running (or a while passes).
  let rerunning = new Set<string>();
  let rerunAt = 0;
  /** Asks what to do; true to go on waiting, false to return as passed. Throws on quit. */
  const ask = async (failure: CiFailure): Promise<boolean> => {
    const choice = await opts.onFailure(failure);
    if (choice === "quit") throw new Error(failure.message);
    if (choice === "skip") {
      opts.log(`  Skipping CI on ${pr.url} at your say-so`);
      return false;
    }
    return true;
  };
  for (;;) {
    const view = JSON.parse(gh(["pr", "view", String(pr.number), "--json", "headRefOid,mergeable,state"], repo)) as {
      headRefOid: string;
      mergeable?: string;
      state?: string;
    };
    if (view.state === "MERGED") throw new MergedElsewhereError(`${pr.url} was merged while this waited for its CI.`);
    // GitHub runs no pull_request workflows on a PR that can't merge.
    if (view.mergeable === "CONFLICTING") {
      throw new Error(`${pr.url} conflicts with its base, so GitHub won't run CI on it: merge the base into the branch, resolve, then land again`);
    }
    const checks = view.headRefOid === sha ? checksOn(gh, repo, sha) : [];
    const name = (c: Check) => c.name;
    for (const c of checks) if (c.outcome === "pending") rerunning.delete(c.name);
    if (Date.now() - rerunAt > 2 * 60_000) rerunning = new Set();
    const failed = checks.filter((c) => c.outcome === "failed" && !rerunning.has(c.name));
    const pending = checks.filter((c) => c.outcome === "pending" || (c.outcome === "failed" && rerunning.has(c.name)));
    const elapsed = Date.now() - started;
    let state: string;
    if (view.headRefOid !== sha) state = `waiting for GitHub to see ${sha.slice(0, 8)}`;
    else if (failed.length) {
      const runIds = [...new Set(failed.flatMap((c) => (c.runId ? [c.runId] : [])))];
      const message = `CI failed on ${pr.url}: ${failed.map(name).join(", ")}`;
      for (const id of runIds) {
        const said = failedLog(gh, repo, id);
        if (said) opts.log(`\nWhat failed in CI:\n${said}\n`);
      }
      if (!(await ask({ url: pr.url, message, failed: failed.map(name) }))) return [];
      rerunning = new Set(failed.map(name));
      rerunAt = Date.now();
      started = Date.now();
      said = "";
      await opts.sleep(opts.pollMs);
      continue;
    } else if (!checks.length) {
      if (elapsed > 5 * 60_000) {
        const message = `No CI checks appeared on ${pr.url} in 5 minutes`;
        if (!(await ask({ url: pr.url, message, failed: [] }))) return [];
        started = Date.now();
        continue;
      }
      state = "waiting for CI to start";
    } else if (!pending.length) {
      opts.log(`  CI passed on ${pr.url} (${checks.length} checks)`);
      return checks.map(name);
    } else state = `CI running: ${pending.map(name).join(", ")}`;
    if (state !== said) opts.log(`  ${state}`);
    said = state;
    if (elapsed > opts.timeoutMs) {
      const message = `Gave up waiting for CI on ${pr.url}`;
      if (!(await ask({ url: pr.url, message, failed: [] }))) return [];
      started = Date.now();
      continue;
    }
    await opts.sleep(opts.pollMs);
  }
}

/**
 * The files `tip` conflicts in when merged into `base` (a remote-tracking
 * ref), or none: `git merge-tree`, which writes nothing to the checkout.
 */
export function mergeConflicts(repo: string, base: string, tip: string): string[] {
  const out = spawnSync("git", ["merge-tree", "--write-tree", "--name-only", "--no-messages", base, tip], { cwd: repo, encoding: "utf8" });
  if (out.status === 0) return [];
  if (out.status === 1) return out.stdout.split("\n").slice(1).filter(Boolean);
  throw new Error(`git merge-tree ${base} ${tip} failed in ${repo}: ${out.stderr.trim()}`);
}

/**
 * Whether this repository's `after` differs from `before` (whose CI passed)
 * only in submodule pointers, each moved to a commit with the same files as
 * the submodule commit that was checked (`checkedTip`): its merge, when
 * nothing else landed on the submodule's base meanwhile. Then `after` holds
 * exactly the files CI checked, and its CI needn't run again. False when
 * anything else changed or can't be read.
 */
export function onlyRepointedToSameFiles(
  root: string,
  before: string,
  after: string,
  subs: Array<{ path: string; checkedTip: string }>,
  remote = "origin",
): boolean {
  try {
    const changed = git(root, ["diff", "--name-only", before, after]).split("\n").filter(Boolean);
    const paths = new Set(subs.map((s) => s.path));
    if (changed.some((f) => !paths.has(f))) return false;
    return subs.every((s) => {
      const subRepo = path.join(root, s.path);
      const pointed = git(root, ["rev-parse", `${after}:${s.path}`]);
      if (!tryGit(subRepo, ["cat-file", "-e", `${pointed}^{commit}`])) spawnSync("git", ["fetch", "--quiet", remote], { cwd: subRepo });
      return git(subRepo, ["rev-parse", `${pointed}^{tree}`]) === git(subRepo, ["rev-parse", `${s.checkedTip}^{tree}`]);
    });
  } catch {
    return false;
  }
}

/**
 * Waits until each repo's narrative is approved at the head that was
 * published (`source`), notifying the reviewer when the wait starts and
 * every `renotifyMs` after. Throws when an approval can't come: the
 * reviewer approved a later head (commits made after publishing, which the
 * PR doesn't have), so land has to publish again.
 */
export async function waitForApproval(
  repos: Array<{ name: string; repo: string; source: string; site: ReviewSite }>,
  opts: {
    notify: (message: string) => void;
    renotifyMs?: number;
    sleep: (ms: number) => Promise<void>;
    pollMs: number;
    now: () => number;
    log: (line: string) => void;
  },
): Promise<void> {
  const renotifyMs = opts.renotifyMs ?? 10 * 60_000;
  let notifiedAt: number | null = null;
  for (;;) {
    const pending: string[] = [];
    for (const r of repos) {
      const approved = (await r.site.getNarrative())?.approval?.head ?? null;
      if (approved === r.source) continue;
      if (approved && approved !== r.source && git(r.repo, ["rev-parse", "HEAD"]) === approved) {
        throw new Error(
          `${r.name}: you approved ${approved.slice(0, 8)}, which has commits the published PR (${r.source.slice(0, 8)}) doesn't. Land again to publish them. Nothing was merged.`,
        );
      }
      pending.push(`${r.name} at ${r.source.slice(0, 8)}`);
    }
    if (!pending.length) {
      if (notifiedAt !== null) opts.log("  Approved");
      return;
    }
    if (notifiedAt === null || opts.now() - notifiedAt >= renotifyMs) {
      const message = `Ready to land: approve ${pending.join(" and ")} on the Review page`;
      if (notifiedAt === null) opts.log(`\n${message}. Waiting…`);
      opts.notify(message);
      notifiedAt = opts.now();
    }
    await opts.sleep(opts.pollMs);
  }
}

/** How often to merge again when the base moves between making the merge and pushing it. */
const MERGE_TRIES = 3;

/**
 * Merges a PR by pushing: makes the merge commit here, from the commit that
 * was checked, and pushes it to the base branch with the developer's own git
 * (so over SSH, with their key). GitHub then marks the PR as merged. The same
 * push deletes the PR's branch, and is refused whole when that isn't at the
 * checked commit any more or the base has moved.
 */
async function merge(
  gh: GhRunner,
  r: PublishedRepo & { pr: NonNullable<PublishedRepo["pr"]> },
  { remote, checks, confirm, log }: { remote: string; checks: string[]; confirm: LandOptions["confirm"]; log: (l: string) => void },
): Promise<void> {
  const { repo, pr, tip, branch, base } = r;
  const { title, body } = JSON.parse(gh(["pr", "view", String(pr.number), "--json", "title,body"], repo)) as { title: string; body: string };
  const upstream = `refs/remotes/${remote}/${base}`;
  const fetchBase = () => {
    git(repo, ["fetch", "--quiet", "--no-recurse-submodules", remote, base]);
    return git(repo, ["rev-parse", upstream]);
  };
  for (let tries = 1; ; tries++) {
    await confirm?.(landStep("merge", { repo, remote, branch, base, tip }, { checks, pull_request: pr.url }));
    const onto = fetchBase();
    const files = mergeConflicts(repo, onto, tip);
    if (files.length) throw new Error(`${pr.url} conflicts with ${remote}/${base} in ${files.join(", ")} now. It wasn't merged.`);
    const tree = git(repo, ["merge-tree", "--write-tree", "--no-messages", onto, tip]);
    const commit = git(repo, ["commit-tree", tree, "-p", onto, "-p", tip, "-m", `${title} (#${pr.number})`, ...(body.trim() ? ["-m", body.trim()] : [])]);
    log(`  Pushing the merge to ${base}; approve the use of your SSH key if you're asked`);
    const lease = `--force-with-lease=refs/heads/${branch}:${tip}`;
    // No hooks: what's pushed has been checked already.
    const pushed = spawnSync("git", ["-c", "core.hooksPath=/dev/null", "push", "--quiet", "--atomic", lease, remote, `${commit}:refs/heads/${base}`, `:refs/heads/${branch}`], { cwd: repo, encoding: "utf8" });
    if (pushed.status === 0) {
      log(`  Merged ${pr.url}`);
      return;
    }
    if (keyRefused(pushed.stderr)) throw new Error(`${pr.url} wasn't merged: ${KEY_REFUSED}`);
    const now = fetchBase();
    // It may have got there although the connection then failed.
    if (tryGit(repo, ["merge-base", "--is-ancestor", commit, now])) {
      log(`  Merged ${pr.url}`);
      return;
    }
    if (now === onto || tries === MERGE_TRIES) throw new Error(`Pushing the merge of ${pr.url} was refused, so it wasn't merged: ${pushed.stderr.trim()}`);
    log(`  ${base} moved on meanwhile; merging again`);
  }
}

const relative = (root: string, r: PublishedRepo) => path.relative(root, r.repo) || ".";

/** Publishes, checks, waits for CI, merges submodules then this repository, and cleans up. */
export async function landReview(options: LandOptions): Promise<LandResult> {
  const log = options.log ?? (() => {});
  const timer = stepTimer(options.now ?? Date.now);
  const root = git(options.repo, ["rev-parse", "--show-toplevel"]);
  let outcome = "failed";
  try {
    const merged = await landSteps(options, log, timer.start, root);
    outcome = merged.length ? "landed" : "nothing to land";
    return { merged, timings: timer.timings };
  } finally {
    timer.end();
    reportTimings(root, timer.timings, outcome, log);
  }
}

async function landSteps(
  options: LandOptions,
  log: (line: string) => void,
  step: (name: string) => void,
  root: string,
): Promise<LandResult["merged"]> {
  const gh = options.gh ?? defaultGh;
  const runCheck = options.runCheck ?? defaultRunCheck;
  const wait = {
    sleep: options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms))),
    pollMs: options.pollMs ?? 15_000,
    timeoutMs: options.timeoutMs ?? 60 * 60_000,
    log,
    onFailure: options.onCiFailure ?? (async (): Promise<CiFailureChoice> => "quit"),
  };
  const publish = () =>
    publishReview({ repo: root, site: options.site, submodules: options.submodules, remote: options.remote, confirm: options.confirm, gh, log });

  step("publish");
  log("Publishing, so each PR is its branch's current squash");
  let published = await publish();
  const open = published.filter((r): r is PublishedRepo & { pr: NonNullable<PublishedRepo["pr"]> } => r.pushed !== "merged" && !!r.pr);
  if (!open.length) {
    log("Nothing to land: every branch is already merged.");
    return [];
  }

  // Before the (slow) local checks: a squash that conflicts with its base
  // gets no CI, so say so now rather than after waiting for checks.
  const remote = options.remote ?? "origin";
  step("conflict check");
  for (const r of open) {
    spawnSync("git", ["fetch", "--quiet", remote, r.base], { cwd: r.repo });
    const files = mergeConflicts(r.repo, `refs/remotes/${remote}/${r.base}`, r.tip);
    if (files.length) {
      throw new Error(
        `${relative(root, r)}: ${r.branch} conflicts with ${remote}/${r.base} in ${files.slice(0, 5).join(", ")}${files.length > 5 ? ", …" : ""}. ` +
          `Merge ${r.base} into the branch, resolve, then land again. Nothing was merged.`,
      );
    }
  }

  const changed = new Set(open.map((r) => relative(root, r)));
  step("local checks");
  log(`\nLocal checks (changes in ${[...changed].join(", ")})`);
  for (const check of options.checks ?? []) {
    if (check.repo !== null && !changed.has(check.repo)) {
      log(`  Skipped (no changes in ${check.repo}): ${check.command}`);
      continue;
    }
    log(`  ${check.command}`);
    if (!runCheck(check.command, root)) throw new Error(`Local check failed: ${check.command}. Nothing was merged.`);
  }

  step("CI");
  log("\nWaiting for CI on every PR before merging any");
  const passed = new Map<string, string[]>();
  for (const r of open) passed.set(r.repo, await waitForChecks(gh, r.repo, r.pr, r.tip, wait));

  const siteOf = (r: PublishedRepo) => (r.repo === root ? options.site : options.submodules?.[relative(root, r)]);
  if (options.approval) {
    step("approval");
    await waitForApproval(
      open.map((r) => ({ name: relative(root, r), repo: r.repo, source: r.source, site: siteOf(r) ?? options.site })),
      { ...options.approval, sleep: wait.sleep, pollMs: wait.pollMs, now: options.now ?? Date.now, log },
    );
  }

  const merged: LandResult["merged"] = [];
  const subs = open.filter((r) => r.repo !== root);
  if (subs.length) step("merge submodules");
  for (const r of subs) {
    log(`\nLanding ${relative(root, r)}`);
    await merge(gh, r, { remote, checks: passed.get(r.repo) ?? [], confirm: options.confirm, log });
    merged.push({ repo: relative(root, r), url: r.pr.url, commit: r.tip });
  }

  if (open.some((r) => r.repo === root)) {
    if (subs.length) {
      step("republish");
      log("\nPointing this repository at the merged submodules");
      published = await publish();
    }
    const own = published[published.length - 1]!;
    if (own.pushed !== "merged" && own.pr) {
      log(`\nLanding ${path.basename(root)}`);
      const checked = open.find((r) => r.repo === root)!;
      const sameFiles =
        subs.length > 0 &&
        onlyRepointedToSameFiles(
          root,
          checked.tip,
          own.tip,
          subs.map((r) => ({ path: relative(root, r), checkedTip: r.tip })),
          remote,
        );
      if (sameFiles) {
        log("  Only the submodule pointers moved, to merges with the files CI already checked: not waiting for CI again");
      } else {
        if (subs.length) step("CI again");
        passed.set(root, await waitForChecks(gh, own.repo, own.pr, own.tip, wait));
      }
      step("merge");
      await merge(gh, { ...own, pr: own.pr }, { remote, checks: passed.get(root) ?? [], confirm: options.confirm, log });
      merged.push({ repo: ".", url: own.pr.url, commit: own.tip });
    }
  }

  step("save reviews");
  for (const r of open) {
    spawnSync("git", ["fetch", "--quiet", remote, r.base], { cwd: r.repo });
    // It has landed whatever happens here, and the site's History page saves what this doesn't.
    await siteOf(r)?.saveLanded().catch((error: unknown) => log(`  Couldn't save ${relative(root, r)}'s review: ${error instanceof Error ? error.message : String(error)}`));
  }

  step("clean up");
  if (!options.noCleanup) cleanUp(root, published, options.remote ?? "origin", log);
  return merged;
}

/**
 * Readies each checkout (this repository first) for the next branch: its
 * base branch fast-forwarded to the remote's, checked out, and the landed
 * branch deleted.
 *
 * Uncommitted changes come along to the base branch: right after a land
 * the landed branch's files match the base's, so the switch usually
 * changes nothing on disk, and git refuses it when it would overwrite
 * something (the checkout then stays where it is). The local branch is
 * deleted only when every commit on it was in the squash that landed;
 * one with commits made since is kept, to be moved onto the base. The
 * local `-squashed` branch publish made is deleted too.
 */
function cleanUp(root: string, published: PublishedRepo[], remote: string, log: (l: string) => void) {
  log("\nBack to the base branch");
  const byRepo = new Map(published.map((r) => [r.repo, r]));
  for (const repo of [root, ...[...byRepo.keys()].filter((r) => r !== root)]) {
    const name = path.relative(root, repo) || path.basename(root);
    git(repo, ["fetch", "--quiet", remote]);
    const head = spawnSync("git", ["symbolic-ref", "--short", `refs/remotes/${remote}/HEAD`], { cwd: repo, encoding: "utf8" });
    const base = head.status === 0 ? head.stdout.trim().replace(`${remote}/`, "") : "main";
    const current = git(repo, ["branch", "--show-current"]);
    const steps: string[] = [];

    if (current !== base) {
      if (!tryGit(repo, ["merge-base", "--is-ancestor", base, `${remote}/${base}`])) {
        log(`  ${name}: ${base} has commits ${remote}/${base} doesn't; left as is`);
        continue;
      }
      git(repo, ["branch", "--quiet", "--force", base, `${remote}/${base}`]);
      if (!tryGit(repo, ["checkout", "--quiet", base])) {
        log(`  ${name}: ${base} updated, but switching to it would overwrite uncommitted changes; still on ${current}`);
        continue;
      }
    } else if (!tryGit(repo, ["merge", "--quiet", "--ff-only", `${remote}/${base}`])) {
      log(`  ${name}: couldn't fast-forward ${base} (uncommitted changes in the way?); left as is`);
      continue;
    }
    if (git(repo, ["status", "--porcelain", "--ignore-submodules"])) steps.push("uncommitted changes kept");

    const landed = byRepo.get(repo)?.squash;
    if (landed && tryGit(repo, ["rev-parse", "--verify", "--quiet", `refs/heads/${landed.branch}`])) {
      git(repo, ["branch", "--quiet", "-D", landed.branch]);
    }
    if (current && current !== base && landed && landed.branch === `${current}-squashed`) {
      if (landed.mapping[git(repo, ["rev-parse", current])]) {
        git(repo, ["branch", "--quiet", "-D", current]);
        steps.push(`deleted ${current}`);
      } else {
        steps.push(`kept ${current}: it has commits made after the land`);
      }
    }
    log(`  ${name}: on ${base} at ${git(repo, ["rev-parse", "--short", "HEAD"])}${steps.length ? ` (${steps.join("; ")})` : ""}`);
  }
}

function tryGit(cwd: string, args: string[]): boolean {
  return spawnSync("git", args, { cwd, stdio: "ignore" }).status === 0;
}
