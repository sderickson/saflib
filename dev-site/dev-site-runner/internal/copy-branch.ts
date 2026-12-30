import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

/**
 * Brings a branch from a bundle into a checkout. The agent can rewrite its
 * own commits (amend, rebase), so the branch is replaced while it's still
 * where the last copy left it; once someone else has moved it, it only goes
 * forward, and this throws when it can't. Git refuses a branch that's
 * checked out.
 */
export async function copyBranch(options: { target: string; bundle: string; ref: string; lastCopied?: string }): Promise<void> {
  const { target, bundle, ref, lastCopied } = options;
  const git = async (args: string[]) => (await exec("git", args, { cwd: target })).stdout.trim();
  const current = await git(["rev-parse", "--verify", "--quiet", ref]).catch(() => null);
  const replace = current !== null && current === lastCopied ? "+" : "";
  // The bundle comes from the agent, so git checks every object.
  await git(["-c", "fetch.fsckObjects=true", "fetch", "--no-tags", "--no-recurse-submodules", bundle, `${replace}${ref}:${ref}`]);
}
