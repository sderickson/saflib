import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Git } from "@saflib/dev-site-runner/lib/landed-as";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import type { DevSiteHttpContext } from "../context.ts";
import { reviewTarget } from "./review/review-target.ts";

const exec = promisify(execFile);

/** Git in a repository; null for one that's no longer in the products file. */
export function repoGit(context: DevSiteHttpContext, repo: string | null): Git | null {
  try {
    return gitIn(reviewTarget(context, repo).repo_root);
  } catch {
    return null;
  }
}

const gitIn = (repoRoot: string): Git => {
  const env = { ...process.env, ...gitDirEnv(repoRoot) };
  return (args) => exec("git", args, { cwd: repoRoot, env, maxBuffer: 16 * 1024 * 1024 }).then(({ stdout }) => stdout.trim(), () => null);
};
