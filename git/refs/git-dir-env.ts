import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Extra environment for running git in `dir` when it's a git directory
 * itself (`.git`, or a submodule's under `.git/modules`) rather than a
 * checkout: history can be read without the working files. Undefined for a
 * checkout. It's explicit because a submodule's names a working tree that
 * may not be there, and because `GIT_DIR` may be set for another repository.
 */
export function gitDirEnv(dir: string): Record<string, string> | undefined {
  const isGitDir = existsSync(path.join(dir, "HEAD")) && existsSync(path.join(dir, "objects"));
  return isGitDir ? { GIT_DIR: dir, GIT_WORK_TREE: dir } : undefined;
}
