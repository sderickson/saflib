/**
 * Publish a branch's review as a pull request (`saf-dev-site review
 * publish`): squash it by bundle, push the squashed branch, open its PR if
 * there isn't one, and keep the review in one comment on it. Run it again
 * after changing the branch or the narrative: the squash is reproducible,
 * so only what changed moves, and the push is a force-with-lease against
 * what this clone last pushed.
 *
 * A product with saflib as a submodule publishes saflib first (its own dev
 * site's narrative), so the product's squashed pointers resolve, and its PR
 * links saflib's. Once saflib's PR is merged, rerunning leaves saflib alone
 * and points the product at the merge commit on saflib's base.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { LandStep } from "@saflib/dev-site-runner/lib/land-messages";
import { runGh } from "./run-gh.ts";
import { rewriteNarrativeCommits, squashByBundles, type SquashBundle, type SquashResult, type SubmoduleMap } from "./review-squash.ts";

/** The narrative as the dev site returns it. */
export interface PublishNarrative {
  branch: string;
  base: string;
  title: string;
  overview: string;
  markdown: string;
  bundles: SquashBundle[];
}

/** What publishing needs from a repo's dev site. */
export interface ReviewSite {
  /** The narrative for the site's checked-out branch, or null. */
  getNarrative(): Promise<PublishNarrative | null>;
  putNarrative(markdown: string, head: string): Promise<void>;
  /** The review export (PR comment markdown) for a branch. */
  getExport(head: string): Promise<string>;
  /** Save the review of whatever landed since it was last asked, before another branch takes the name. */
  saveLanded(): Promise<void>;
}

/** Runs `gh` in a directory and returns its stdout. */
export type GhRunner = (args: string[], cwd: string) => string;

export interface PublishTarget {
  /** The repository (any directory in it). */
  repo: string;
  site: ReviewSite;
  /** The head that was reviewed: publishing any other is refused. Omitted: whatever the head is. */
  commit?: string;
}

export interface PublishOptions extends PublishTarget {
  /** Submodule path → its repo's dev site; published first. */
  submodules?: Record<string, ReviewSite>;
  remote?: string;
  /** Squash and print the plan; push nothing, open and comment nothing. */
  dryRun?: boolean;
  /** Waits for a yes before each push. Omitted: pushes straight away. */
  confirm?: (step: LandStep) => Promise<void>;
  gh?: GhRunner;
  log?: (line: string) => void;
}

export interface PublishedRepo {
  repo: string;
  /** The squashed branch pushed for the PR (`<branch>-squashed`). */
  branch: string;
  /** The branch's head that was squashed: what was reviewed. */
  source: string;
  /** The branch the PR merges into (the narrative's base), as fetched from the remote. */
  base: string;
  tip: string;
  pushed: "created" | "updated" | "unchanged" | "dry-run" | "merged";
  /** When the squashed branch is already in the base: the merge commit that brought it in. */
  merged: string | null;
  pr: { number: number; url: string; created: boolean } | null;
  comment: "created" | "updated" | "unchanged" | "dry-run" | "merged";
  squash: SquashResult;
}

/** Marks the review comment so later runs update it in place. */
export const REVIEW_COMMENT_MARKER = "<!-- saf-dev-site review -->";

/** GitHub's limit on a comment's body. */
const MAX_COMMENT = 65_536;

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function revParse(cwd: string, ref: string): string | null {
  const r = spawnSync("git", ["rev-parse", "--verify", "--quiet", ref], { cwd, encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** The review comment's body: the marker, then the export, cut to fit. */
export function reviewCommentBody(exportMarkdown: string): string {
  const body = `${REVIEW_COMMENT_MARKER}\n${exportMarkdown.trim()}\n`;
  if (body.length <= MAX_COMMENT) return body;
  const note = "\n\n_Cut to fit a comment; the rest is on the dev site's Review page._\n";
  return body.slice(0, MAX_COMMENT - note.length) + note;
}

/** A new PR's description: the overview, where the review is, what it needs merged first. */
export function pullRequestBody(narrative: PublishNarrative, dependsOn: string[]): string {
  const parts = [narrative.overview.trim()];
  if (dependsOn.length) parts.push(`Needs ${dependsOn.join(" and ")} first.`);
  parts.push(
    "One commit per feature or fix; the review (each one's summary, decisions and original commits) is in the comment below, kept up to date by `saf-dev-site review publish`.",
  );
  return parts.join("\n\n") + "\n";
}

/**
 * Pushes `branch` to `remote`, refusing if the remote moved since this
 * clone last pushed or fetched it (someone else pushed to it).
 */
function push(repo: string, remote: string, branch: string, tip: string, dryRun: boolean, log: (l: string) => void): PublishedRepo["pushed"] {
  const known = revParse(repo, `refs/remotes/${remote}/${branch}`);
  if (known === tip) return "unchanged";
  if (dryRun) {
    log(`  Would push ${branch} (${tip.slice(0, 8)}) to ${remote}${known ? `, replacing ${known.slice(0, 8)}` : ""}`);
    return "dry-run";
  }
  const lease = `--force-with-lease=refs/heads/${branch}:${known ?? ""}`;
  const r = spawnSync("git", ["-c", "core.hooksPath=/dev/null", "push", "--quiet", lease, remote, `${tip}:refs/heads/${branch}`], { cwd: repo, encoding: "utf8" });
  if (r.status !== 0) {
    const problem = keyProblem(r.stderr);
    if (problem) throw new Error(`${branch} wasn't pushed: ${problem}`);
    throw new Error(
      `Pushing ${branch} was refused: ${r.stderr.trim()}\nIf someone else pushed to it, fold their change into the original branch first; to replace it anyway, delete ${remote}/${branch} and run again.`,
    );
  }
  // Remember what was pushed, for the next run's lease.
  git(repo, ["update-ref", `refs/remotes/${remote}/${branch}`, tip]);
  return known ? "updated" : "created";
}

/** A remote's repository on GitHub, as `owner/name`, or its address elsewhere. */
export function repositoryOf(repo: string, remote: string): string {
  const address = git(repo, ["remote", "get-url", "--push", remote]);
  return /github\.com[:/](.+?)(?:\.git)?$/.exec(address)?.[1] ?? address;
}

/** What a push is about to do, for the developer to say yes to. */
export function landStep(action: "push" | "merge", r: { repo: string; remote: string; branch: string; base: string; tip: string }, done: Partial<Pick<LandStep, "checks" | "pull_request">> = {}): LandStep {
  const commits = git(r.repo, ["log", "--format=%H %s", `refs/remotes/${r.remote}/${r.base}..${r.tip}`]).split("\n").filter(Boolean);
  return {
    action,
    repository: repositoryOf(r.repo, r.remote),
    branch: r.branch,
    base: r.base,
    commit: r.tip,
    commits: commits.map((line) => ({ hash: line.slice(0, line.indexOf(" ")), subject: line.slice(line.indexOf(" ") + 1) })),
    checks: done.checks ?? [],
    pull_request: done.pull_request ?? null,
  };
}

/** Why a branch at `head` isn't landed or deployed when it was reviewed at `commit`. */
export const movedOn = (branch: string, head: string, commit: string): string =>
  `${branch} is at ${head.slice(0, 9)} now, not ${commit.slice(0, 9)} as it was reviewed. Review what's new first.`;

/** What kept a push from using the developer's SSH key and what to do about it, going by what git printed; null when it was something else. */
export function keyProblem(stderr: string): string | null {
  // A key that isn't approved is refused by the server too, so this comes first.
  if (/signing failed/.test(stderr)) return "the use of your SSH key wasn't approved. 1Password stops asking after about a minute. Try again when you're at your computer.";
  if (/Permission denied \(publickey/.test(stderr)) {
    return "GitHub doesn't know your SSH key, or wasn't offered one. Check that the key is in your GitHub account (Settings > SSH and GPG keys) and that your SSH agent, such as 1Password, is running. Revoking an app there deletes the keys added through it.";
  }
  return null;
}

/**
 * The commit on `base` that brought `tip` in (the oldest merge between
 * them), `tip` itself when it was fast-forwarded, or null when it isn't in
 * `base`.
 */
function mergedInto(repo: string, tip: string, base: string): string | null {
  if (spawnSync("git", ["merge-base", "--is-ancestor", tip, base], { cwd: repo }).status !== 0) return null;
  const merges = git(repo, ["rev-list", "--ancestry-path", "--merges", "--reverse", `${tip}..${base}`]).split("\n").filter(Boolean);
  return merges[0] ?? tip;
}

/**
 * A merged submodule's map with its squashed tip replaced by the merge
 * commit, so the superproject points at the submodule's base, not at a
 * commit only its merged branch reached.
 */
function pointAtMerge(map: SubmoduleMap, tip: string, merge: string): SubmoduleMap {
  const swap = (c: string) => (c === tip ? merge : c);
  return {
    includes: Object.fromEntries(Object.entries(map.includes).map(([k, v]) => [k, swap(v)])),
    order: map.order.map(swap),
  };
}

/** Squashes, pushes, opens the PR and keeps its review comment, for one repo. */
async function publishOne(
  target: PublishTarget,
  opts: { remote: string; dryRun: boolean; confirm?: PublishOptions["confirm"]; gh: GhRunner; log: (l: string) => void; submoduleMaps: Record<string, SubmoduleMap>; dependsOn: string[] },
): Promise<PublishedRepo> {
  const { log, gh, remote, dryRun } = opts;
  const repo = git(target.repo, ["rev-parse", "--show-toplevel"]);
  const narrative = await target.site.getNarrative();
  if (!narrative) throw new Error(`No narrative for ${repo}'s branch yet: write one and \`saf-dev-site review narrative put <file>\`.`);
  const branch = `${narrative.branch}-squashed`;
  const source = git(repo, ["rev-parse", "HEAD"]);
  if (target.commit && source !== target.commit) throw new Error(movedOn(narrative.branch, source, target.commit));
  log(`${path.basename(repo)}: squashing ${narrative.branch} into ${branch}`);
  const squash = squashByBundles({
    repo,
    base: narrative.base,
    head: source,
    bundles: narrative.bundles,
    branch,
    submodules: opts.submoduleMaps,
    log: (l) => log(`  ${l}`),
  });
  for (const g of squash.groups) log(`  ${g.commit ? g.commit.slice(0, 8) : "(none)  "} ${g.slugs.join(" + ")}`);

  // Already merged (its PR landed): nothing to push, open or comment.
  spawnSync("git", ["fetch", "--quiet", remote, narrative.base], { cwd: repo });
  const merged = mergedInto(repo, squash.tip, `refs/remotes/${remote}/${narrative.base}`);
  if (merged) {
    log(`  Already in ${remote}/${narrative.base} (${merged.slice(0, 8)}); nothing to push`);
    return { repo, branch, source, base: narrative.base, tip: squash.tip, pushed: "merged", merged, pr: null, comment: "merged", squash };
  }

  // The squashed branch's own review, so the comment lists its commits.
  await target.site.putNarrative(rewriteNarrativeCommits(narrative.markdown, squash.groups), branch);
  const comment = reviewCommentBody(await target.site.getExport(branch));

  if (!dryRun && revParse(repo, `refs/remotes/${remote}/${branch}`) !== squash.tip) {
    await opts.confirm?.(landStep("push", { repo, remote, branch, base: narrative.base, tip: squash.tip }));
  }
  const pushed = push(repo, remote, branch, squash.tip, dryRun, log);
  log(`  Push: ${pushed}`);

  const found = JSON.parse(gh(["pr", "list", "--head", branch, "--state", "open", "--json", "number,url"], repo) || "[]") as Array<{
    number: number;
    url: string;
  }>;
  let pr: PublishedRepo["pr"] = found[0] ? { ...found[0], created: false } : null;
  const scratch = mkdtempSync(path.join(tmpdir(), "saf-publish-"));
  try {
    if (!pr) {
      if (dryRun) {
        log(`  Would open a PR: ${branch} → ${narrative.base}, "${narrative.title}"`);
      } else {
        const bodyFile = path.join(scratch, "body.md");
        writeFileSync(bodyFile, pullRequestBody(narrative, opts.dependsOn));
        const url = gh(["pr", "create", "--base", narrative.base, "--head", branch, "--title", narrative.title, "--body-file", bodyFile], repo)
          .split("\n")
          .pop()!;
        pr = { number: Number(/\/pull\/(\d+)/.exec(url)?.[1]), url, created: true };
        log(`  Opened ${url}`);
      }
    } else log(`  PR: ${pr.url}`);

    let commentState: PublishedRepo["comment"] = "dry-run";
    if (pr && !dryRun) {
      const existing = gh(
        [
          "api",
          "--paginate",
          `repos/{owner}/{repo}/issues/${pr.number}/comments`,
          "--jq",
          `.[] | select(.body | startswith(${JSON.stringify(REVIEW_COMMENT_MARKER)})) | {id, body}`,
        ],
        repo,
      )
        .split("\n")
        .filter(Boolean)
        .map((l) => JSON.parse(l) as { id: number; body: string })[0];
      const bodyFile = path.join(scratch, "comment.md");
      writeFileSync(bodyFile, comment);
      if (!existing) {
        gh(["pr", "comment", String(pr.number), "--body-file", bodyFile], repo);
        commentState = "created";
      } else if (existing.body.trim() === comment.trim()) {
        commentState = "unchanged";
      } else {
        gh(["api", "-X", "PATCH", `repos/{owner}/{repo}/issues/comments/${existing.id}`, "-F", `body=@${bodyFile}`], repo);
        commentState = "updated";
      }
      log(`  Review comment: ${commentState}`);
    } else if (dryRun) log(`  Would ${pr ? "update" : "post"} the review comment (${comment.length} characters)`);
    return { repo, branch, source, base: narrative.base, tip: squash.tip, pushed, merged: null, pr, comment: commentState, squash };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/** Whether HEAD has commits its remote's default branch doesn't. */
function hasOwnCommits(repo: string, remote: string): boolean {
  const base = revParse(repo, `refs/remotes/${remote}/HEAD`) ?? revParse(repo, `refs/remotes/${remote}/main`);
  if (!base) return true;
  return git(repo, ["rev-list", "--count", `${base}..HEAD`]) !== "0";
}

/**
 * Publishes the submodules' branches, then this repo's: squashed, pushed,
 * with a PR each and the review in a comment. Returns them in that order.
 */
export async function publishReview(options: PublishOptions): Promise<PublishedRepo[]> {
  const log = options.log ?? (() => {});
  const common = { remote: options.remote ?? "origin", dryRun: options.dryRun ?? false, confirm: options.confirm, gh: options.gh ?? runGh, log };
  const repo = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const results: PublishedRepo[] = [];
  const submoduleMaps: Record<string, SubmoduleMap> = {};
  const dependsOn: string[] = [];
  for (const [subPath, site] of Object.entries(options.submodules ?? {})) {
    const subRepo = path.join(repo, subPath);
    // A submodule with nothing of its own on this branch (no narrative, no
    // commits past its base) has nothing to publish.
    if (!(await site.getNarrative()) && !hasOwnCommits(subRepo, common.remote)) {
      log(`${subPath}: no changes of its own; skipped`);
      continue;
    }
    const sub = await publishOne({ repo: subRepo, site }, { ...common, submoduleMaps: {}, dependsOn: [] });
    submoduleMaps[subPath] = sub.merged ? pointAtMerge(sub.squash.submoduleMap, sub.tip, sub.merged) : sub.squash.submoduleMap;
    if (sub.pr) dependsOn.push(sub.pr.url);
    results.push(sub);
  }
  results.push(await publishOne({ repo, site: options.site, commit: options.commit }, { ...common, submoduleMaps, dependsOn }));
  return results;
}
