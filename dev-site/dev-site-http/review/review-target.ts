/**
 * Which repository a review request is about: the dev site's own checkout,
 * or one of its submodules (`?repo=saflib`), so one dev site reviews a
 * product and its framework side by side.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import type { BuildReviewOptions } from "@saflib/review/branch/build-review";

/** The repository to review, and the submodule path when it's one (null for the dev site's own). */
export interface ReviewTarget extends BuildReviewOptions {
  repo: string | null;
}

/** `repo` isn't a submodule of the dev site's checkout. */
export class UnknownRepoError extends Error {}

/** The submodule paths in `.gitmodules`. */
export function submodulePaths(repoRoot: string): string[] {
  const r = spawnSync("git", ["config", "--file", ".gitmodules", "--get-regexp", "\\.path$"], { cwd: repoRoot, encoding: "utf8" });
  if (r.status !== 0) return [];
  return r.stdout
    .split("\n")
    .map((l) => l.split(" ")[1]?.trim())
    .filter((p): p is string => !!p);
}

/** The branch `origin` checks out by default; `main` when the clone doesn't say. */
export function remoteDefaultBranch(repoRoot: string): string {
  const r = spawnSync("git", ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], { cwd: repoRoot, encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim().replace(/^origin\//, "") : "main";
}

/**
 * The review target for a request: the dev site's checkout, or the
 * submodule named by `repo`. Either is reviewed whole, not just the dev
 * site's product: a branch can change every product in the repository, and
 * a package outside the product would otherwise show as "not in a package".
 */
export function reviewTarget(context: BuildReviewOptions, repo: string | undefined | null): ReviewTarget {
  if (!repo) return { repo_root: context.repo_root, product_root: "", repo: null };
  if (!submodulePaths(context.repo_root).includes(repo)) {
    throw new UnknownRepoError(`"${repo}" isn't a submodule of this repository`);
  }
  return { repo_root: path.join(context.repo_root, repo), product_root: "", repo };
}

/**
 * Where a branch's narrative and answers are kept: the branch name for the
 * dev site's own repository, `<submodule>:<branch>` for a submodule (both
 * often share a branch name).
 */
export function narrativeKey(target: { repo?: string | null }, branch: string): string {
  return target.repo ? `${target.repo}:${branch}` : branch;
}
