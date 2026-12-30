import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);
const git = async (cwd: string, args: string[]) => (await exec("git", args, { cwd })).stdout.trim();

/** saflib's main branch, as last fetched. */
export const SAFLIB_MAIN = "refs/remotes/origin/main";

const DAY_MS = 24 * 60 * 60_000;

/** A commit of saflib's, and how far it is from the latest. */
export interface SaflibVersion {
  commit: string;
  date: string;
  subject: string;
  /** How many commits saflib's main has that it doesn't. */
  behind: number;
  /** How many days older it is than the latest. */
  days_behind: number;
}

/** A checkout's main branch: `main`, or `master` where there isn't one. */
export async function mainBranch(repo: string): Promise<string> {
  for (const name of ["main", "master"]) {
    if (await git(repo, ["rev-parse", "--verify", "--quiet", `refs/heads/${name}`]).catch(() => null)) return name;
  }
  throw new Error(`${repo} has no main or master branch.`);
}

/**
 * A checkout's main branch, or the remote's as last fetched when that has
 * everything the checkout's own does and more: a branch that just landed,
 * say, that hasn't been pulled.
 */
export async function newestMain(repo: string): Promise<string> {
  const name = await mainBranch(repo);
  const remote = `refs/remotes/origin/${name}`;
  return git(repo, ["merge-base", "--is-ancestor", name, remote]).then(() => remote, () => name);
}

/**
 * Fetches saflib's main branch into a checkout of it, without signing in:
 * saflib is public, and a key may be kept somewhere that asks the developer
 * each time it's used. No branch of the checkout's own moves.
 */
export async function fetchSaflib(saflib: string): Promise<void> {
  const url = publicUrl(await git(saflib, ["remote", "get-url", "origin"]));
  await exec("git", ["-c", "credential.helper=", "fetch", "--quiet", "--no-tags", "--no-recurse-submodules", url, `+refs/heads/main:${SAFLIB_MAIN}`], {
    cwd: saflib,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
}

/** A GitHub SSH address as its HTTPS one; any other as it is. */
export const publicUrl = (remote: string) => remote.replace(/^(?:ssh:\/\/)?git@github\.com[:/]/, "https://github.com/");

/** Describes one of saflib's commits. */
export async function describeSaflib(saflib: string, commit: string): Promise<SaflibVersion> {
  const [hash, date, subject] = (await git(saflib, ["log", "-1", "--format=%H%x00%cI%x00%s", "--end-of-options", commit])).split("\0");
  const behind = Number(await git(saflib, ["rev-list", "--count", `${hash}..${SAFLIB_MAIN}`]));
  const latest = await git(saflib, ["log", "-1", "--format=%cI", SAFLIB_MAIN]);
  const days_behind = behind ? Math.max(0, Math.round((Date.parse(latest) - Date.parse(date!)) / DAY_MS)) : 0;
  return { commit: hash!, date: date!, subject: subject!, behind, days_behind };
}

/**
 * The saflib each checkout's main branch has, by the target's id; for saflib
 * itself, the latest. One that can't be told is left out.
 */
export async function saflibVersions(targets: { id: string; repo: string }[]): Promise<Map<string, SaflibVersion>> {
  const saflib = targets.find(({ id }) => id === "saflib")?.repo;
  const versions = new Map<string, SaflibVersion>();
  if (!saflib) return versions;
  await fetchSaflib(saflib).catch(() => {}); // Offline, what was fetched last will do.
  await Promise.all(
    targets.map(async ({ id, repo }) => {
      try {
        const root = await git(repo, ["rev-parse", "--show-toplevel"]);
        const commit = id === "saflib" ? SAFLIB_MAIN : await git(root, ["rev-parse", "--verify", `${await newestMain(root)}:saflib`]);
        versions.set(id, await describeSaflib(saflib, commit));
      } catch {
        // No saflib submodule, or a commit of it that was never pushed.
      }
    }),
  );
  return versions;
}
