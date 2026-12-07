import { existsSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import type { ReturnsError } from "@saflib/utils";
import { GitCommandError } from "../errors/git-command-error.ts";

/**
 * The root of the innermost git repository containing `path` — for a path
 * inside a submodule, the submodule's root. `path` need not exist; the
 * nearest existing ancestor directory is used.
 */
export function repoRootFor(
  path: string,
): ReturnsError<string, GitCommandError> {
  let dir = isAbsolute(path) ? path : resolve(path);
  while (!existsSync(dir) || !statSync(dir).isDirectory()) {
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  // Walk up to the nearest `.git` (a directory, or a file for submodules and
  // worktrees) — what git itself does, without spawning it. This is called
  // for every source of every build, so it needs to be cheap.
  for (let current = dir; ; current = dirname(current)) {
    if (existsSync(join(current, ".git"))) {
      return { result: realpathSync(current) };
    }
    if (dirname(current) === current) break;
  }
  return {
    error: new GitCommandError(`Not inside a git repository: ${path}`, {
      args: ["rev-parse", "--show-toplevel"],
    }),
  };
}
