import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";
import { parseRenameNameStatus } from "./list-renames.ts";

/**
 * Where files that were added in `base..head`, and moved again before `head`,
 * ended up: each earlier path and its path at `head`, through however many
 * moves. Paths in use at `base` or `head` aren't earlier paths, so a file
 * that was there all along and moved isn't in it. Merge commits are skipped.
 */
export function laterNames(repoRoot: string, base: string, head: string): ReturnsError<Map<string, string>, GitCommandError> {
  const { result, error } = execGit(repoRoot, [
    "log", "-z", "--format=", "--find-renames", "--name-status", "--diff-filter=R",
    "--no-merges", "--topo-order", `${base}..${head}`,
  ]);
  if (error) return { error };
  const names = new Map<string, string>();
  // Newest first, so where a file went after this move is already known.
  for (const { fromPath, toPath } of parseRenameNameStatus(result)) {
    if (!names.has(fromPath)) names.set(fromPath, names.get(toPath) ?? toPath);
  }
  if (!names.size) return { result: names };
  for (const ref of [base, head]) {
    const present = execGit(repoRoot, ["ls-tree", "-r", "-z", "--name-only", "--full-tree", ref, "--", ...names.keys()]);
    if (present.error) return { error: present.error };
    for (const path of present.result.split("\0")) names.delete(path);
  }
  return { result: names };
}
