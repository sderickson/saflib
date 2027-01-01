import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { landedAs, type Git } from "../lib/landed-as.ts";
import { RunnerError, type JobTarget } from "./runner.ts";

const exec = promisify(execFile);

/**
 * Deletes a branch that has landed from the developer's checkout, with the
 * squashed copy its PR was made from. One that's checked out stays: git
 * refuses, and there may be work in it.
 */
export async function deleteLandedBranch(targets: Pick<JobTarget, "id" | "repo">[], { target, branch, head }: { target: string; branch: string; head: string }): Promise<void> {
  const repo = targets.find(({ id }) => id === target)?.repo;
  if (!repo) throw new RunnerError(404, `There's no repository "${target}".`);
  const git: Git = (args) => exec("git", args, { cwd: repo, maxBuffer: 16 * 1024 * 1024 }).then(({ stdout }) => stdout.trim(), () => null);
  const headOf = (name: string) => git(["rev-parse", "--verify", "--quiet", `refs/heads/${name}`]);

  if (branch === "main" || branch === "master") throw new RunnerError(409, `${branch} is the main branch.`);
  const now = await headOf(branch);
  if (!now) throw new RunnerError(404, `There's no branch ${branch} any more.`);
  if (now !== head) throw new RunnerError(409, `${branch} has new commits since.`);
  if (!(await landedAs(git, head))) throw new RunnerError(409, `${branch} isn't on the main branch.`);

  const remove = (name: string) =>
    exec("git", ["branch", "-D", "--", name], { cwd: repo }).catch((error: { stderr?: string }) => {
      const at = /(?:checked out at|used by worktree at) '(.+)'/.exec(error.stderr ?? "")?.[1];
      throw new RunnerError(409, at ? `${name} is checked out in ${at}. Switch that to another branch first.` : `git couldn't delete it: ${error.stderr?.trim()}`);
    });
  await remove(branch);
  const copy = `${branch}-squashed`;
  const copied = await headOf(copy);
  if (copied && (await landedAs(git, copied))) await remove(copy).catch(() => {});
}
