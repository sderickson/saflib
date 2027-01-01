/**
 * Which repository a review request is about: the dev site's own checkout,
 * one of its submodules (`?repo=saflib`), or, for a dev site of several
 * products, a product (`?repo=@shop`) or its submodule (`?repo=@shop/saflib`).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import type { BuildReviewOptions } from "@saflib/review/branch/build-review";

/** The repository to review, and its name in requests (null for the dev site's own). */
export interface ReviewTarget extends BuildReviewOptions {
  repo: string | null;
}

/** Where to look for repositories. */
export interface ReviewRepos extends BuildReviewOptions {
  /** A folder with each product's git directory, by product id. */
  products_dir?: string;
}

/** `repo` isn't one this dev site has. */
export class UnknownRepoError extends Error {}

/** A repository's submodules, by name in `.gitmodules` (from its checkout, or `HEAD` when all there is is its git directory). */
function submodules(repoRoot: string): { name: string; path: string }[] {
  const env = gitDirEnv(repoRoot);
  const source = env ? ["--blob", "HEAD:.gitmodules"] : ["--file", ".gitmodules"];
  const r = spawnSync("git", ["config", ...source, "--get-regexp", "\\.path$"], { cwd: repoRoot, encoding: "utf8", env: { ...process.env, ...env } });
  if (r.status !== 0) return [];
  return [...r.stdout.matchAll(/^submodule\.(.+)\.path (.+)$/gm)].map(([, name, p]) => ({ name: name!, path: p!.trim() }));
}

/**
 * What to pass as `repo` for each submodule of the dev site's checkout, or of
 * the product `repo` names, that has `head` too: a branch often changes only
 * the repository it's in.
 */
export function submoduleRepos(repos: ReviewRepos, repo: string | null | undefined, head: string): string[] {
  if (repo && (!repo.startsWith("@") || repo.includes("/"))) return [];
  const names = submodules(reviewTarget(repos, repo).repo_root).map((s) => (repo ? `${repo}/${s.path}` : s.path));
  return names.filter((name) => hasCommit(reviewTarget(repos, name).repo_root, head));
}

/** What to pass as `repo` for every other repository there is: the checkout's submodules, then each product. */
export function otherRepos(repos: ReviewRepos): string[] {
  const own = submodules(repos.repo_root).filter((s) => existsSync(path.join(repos.repo_root, s.path, ".git")));
  const products = repos.products_dir && existsSync(repos.products_dir) ? readdirSync(repos.products_dir).sort() : [];
  return [...own.map((s) => s.path), ...products.map((id) => `@${id}`)];
}

function hasCommit(repoRoot: string, ref: string): boolean {
  if (!existsSync(repoRoot)) return false;
  const args = ["rev-parse", "--verify", "--quiet", "--end-of-options", `${ref}^{commit}`];
  return spawnSync("git", args, { cwd: repoRoot, env: { ...process.env, ...gitDirEnv(repoRoot) } }).status === 0;
}

/** The branch `origin` checks out by default; `main` when the clone doesn't say. */
export function remoteDefaultBranch(repoRoot: string): string {
  const r = spawnSync("git", ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], {
    cwd: repoRoot,
    encoding: "utf8",
    env: { ...process.env, ...gitDirEnv(repoRoot) },
  });
  return r.status === 0 ? r.stdout.trim().replace(/^origin\//, "") : "main";
}

/**
 * The review target for a request. A repository is reviewed whole, not just
 * the dev site's product: a branch can change every product in it, and a
 * package outside the product would otherwise show as "not in a package".
 */
export function reviewTarget(repos: ReviewRepos, repo: string | undefined | null): ReviewTarget {
  if (!repo) return { repo_root: repos.repo_root, product_root: "", repo: null };
  if (repo.startsWith("@")) return productTarget(repos, repo);
  if (!submodules(repos.repo_root).some((s) => s.path === repo)) {
    throw new UnknownRepoError(`"${repo}" isn't a submodule of this repository`);
  }
  return { repo_root: path.join(repos.repo_root, repo), product_root: "", repo };
}

function productTarget(repos: ReviewRepos, repo: string): ReviewTarget {
  const [, id, sub] = /^@([a-z0-9][a-z0-9-]*)(?:\/(.+))?$/.exec(repo) ?? [];
  const root = id && repos.products_dir ? path.join(repos.products_dir, id) : null;
  if (!root || !existsSync(root)) throw new UnknownRepoError(`This dev site has no product "${repo}"`);
  if (!sub) return { repo_root: root, product_root: "", repo };
  const submodule = submodules(root).find((s) => s.path === sub);
  // Names come from the repository, so not one that leads elsewhere.
  if (!submodule || submodule.name.split("/").includes("..")) throw new UnknownRepoError(`"${sub}" isn't a submodule of ${id}`);
  return { repo_root: path.join(root, "modules", submodule.name), product_root: "", repo };
}

/**
 * Where a branch's narrative and answers are kept: the branch name for the
 * dev site's own repository, `<repo>:<branch>` for any other (they often
 * share a branch name).
 */
export function narrativeKey(target: { repo?: string | null }, branch: string): string {
  return target.repo ? `${target.repo}:${branch}` : branch;
}
