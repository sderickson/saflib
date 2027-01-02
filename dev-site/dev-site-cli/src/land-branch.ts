import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { movedOn } from "./review-publish.ts";
import { landReview, MergedElsewhereError, type LandOptions } from "./review-land.ts";

const git = (cwd: string, args: string[]) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const tryGit = (cwd: string, args: string[]) => spawnSync("git", args, { cwd, stdio: "ignore" }).status === 0;

/** The submodules a range of commits (`a...b`) moves, each with where it was and where it goes. */
export function movedSubmodules(root: string, range: string): { sub: string; from: string; to: string }[] {
  const changed = git(root, ["diff", "--raw", "--no-abbrev", "--no-renames", range]).split("\n");
  return changed
    .filter((line) => / 160000 /.test(` ${line.slice(1)}`))
    .map((line) => {
      const [, , from, to] = line.split(/\s/);
      return { sub: line.split("\t")[1]!, from: from!, to: to! };
    });
}

/** Whether a submodule goes from one commit to a later one, both already on its remote's main branch. */
export function movesForwardOnMain(sub: string, remote: string, from: string, to: string): boolean {
  const main = `refs/remotes/${remote}/main`;
  return (
    tryGit(sub, ["fetch", "--quiet", "--no-tags", "--no-recurse-submodules", remote, `+refs/heads/main:${main}`]) &&
    tryGit(sub, ["merge-base", "--is-ancestor", to, main]) &&
    tryGit(sub, ["merge-base", "--is-ancestor", from, to])
  );
}

/**
 * Moves a submodule's checkout along with the pointer to it, which pulling
 * doesn't. One that isn't at the old commit, on `main` or no branch, has work
 * of the developer's own in it, and is left alone.
 */
function moveCheckout(sub: string, from: string, to: string): boolean {
  const head = git(sub, ["rev-parse", "HEAD"]);
  if (head === to) return true;
  const branch = git(sub, ["branch", "--show-current"]);
  if (head !== from || (branch && branch !== "main")) return false;
  return tryGit(sub, branch ? ["merge", "--quiet", "--ff-only", to] : ["checkout", "--quiet", "--detach", to]);
}

/** Runs something with no git hooks, in this process or any it starts: they can be the branch's own code. */
async function withoutHooks(run: () => Promise<void>): Promise<void> {
  const before = process.env.GIT_CONFIG_COUNT;
  const n = Number(before ?? 0);
  Object.assign(process.env, { GIT_CONFIG_COUNT: String(n + 1), [`GIT_CONFIG_KEY_${n}`]: "core.hooksPath", [`GIT_CONFIG_VALUE_${n}`]: "/dev/null" });
  try {
    await run();
  } finally {
    if (before === undefined) delete process.env.GIT_CONFIG_COUNT;
    else process.env.GIT_CONFIG_COUNT = before;
  }
}

/**
 * Lands a branch as it was reviewed without checking it out where the developer is
 * working: from a temporary worktree of its own. That has nothing installed
 * and none of the branch's code runs here, which may be an agent's: the
 * PR's CI is what tests it. While it lands, the branch can't be moved by a
 * copy of an agent's work.
 */
export const landBranch = (options: LandBranchOptions): Promise<void> => withoutHooks(() => land(options));

/** What {@link landBranch} needs: the branch, and what landing any needs. */
export type LandBranchOptions = Pick<LandOptions, "repo" | "site" | "remote" | "gh" | "sleep" | "confirm"> & {
  branch: string;
  /** The head that was reviewed. Omitted: the one it has now. */
  commit?: string;
  log: (line: string) => void;
};

async function land(options: LandBranchOptions): Promise<void> {
  const { branch, site, log, remote = "origin" } = options;
  const root = git(options.repo, ["rev-parse", "--show-toplevel"]);
  const narrative = await site.getNarrative();
  if (!narrative) throw new Error(`${branch} has no review notes yet, and they're what its PR and commits are made from.`);
  const head = git(root, ["rev-parse", "--verify", `refs/heads/${branch}`]);
  if (options.commit && head !== options.commit) throw new Error(movedOn(branch, head, options.commit));
  const { base } = narrative;

  git(root, ["fetch", "--quiet", "--no-recurse-submodules", remote, base]);
  const moved = movedSubmodules(root, `refs/remotes/${remote}/${base}...${head}`);
  const unlanded = moved.find(({ sub, from, to }) => !movesForwardOnMain(path.join(root, sub), remote, from, to));
  if (unlanded) throw new Error(`${branch} moves ${unlanded.sub} to a commit that isn't further along its main branch, so that has to land with it. Check the branch out and use \`npm run land\`.`);

  const scratch = mkdtempSync(path.join(tmpdir(), "saf-land-"));
  const worktree = path.join(scratch, path.basename(root));
  // --force: the branch may be checked out where the developer is working.
  git(root, ["worktree", "add", "--quiet", "--force", worktree, branch]);
  try {
    await landReview({
      ...options,
      repo: worktree,
      commit: head,
      noCleanup: true,
    });
  } catch (error) {
    if (!(error instanceof MergedElsewhereError)) throw error;
    log(error.message);
  } finally {
    git(root, ["worktree", "remove", "--force", worktree]);
    rmSync(scratch, { recursive: true, force: true });
  }

  const upstream = `refs/remotes/${remote}/${base}`;
  git(root, ["fetch", "--quiet", "--no-recurse-submodules", remote, base]);
  const onBase = git(root, ["branch", "--show-current"]) === base;
  const updated = onBase
    ? tryGit(root, ["merge", "--quiet", "--ff-only", upstream])
    : tryGit(root, ["merge-base", "--is-ancestor", base, upstream]) && tryGit(root, ["branch", "--quiet", "--force", base, upstream]);
  log(updated ? `Landed. Your ${base} has it too.` : `Landed. Your own ${base} couldn't be updated; pull it when you're ready.`);
  if (!updated || !onBase) return;
  const behind = moved.filter(({ sub, from, to }) => !moveCheckout(path.join(root, sub), from, to)).map(({ sub }) => sub);
  if (behind.length) log(`Your ${behind.join(" and ")} has work of its own, so it isn't at the commit ${base} has now. Move it there before you deploy.`);
}
