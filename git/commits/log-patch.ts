import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

/**
 * `git log --reverse -p -U0 -M` over `range` (e.g. `base..head`), oldest
 * first: each commit's header in `format`, then only its changed lines (no
 * context). One call for a whole branch. Merge commits are left out: merging
 * main into a branch only brings in work already reviewed there.
 */
export function logPatch(repoRoot: string, range: string, format: string): ReturnsError<string, GitCommandError> {
  return execGit(repoRoot, ["log", "--reverse", "--no-merges", "--no-color", "-p", "-U0", "-M", `--format=${format}`, range]);
}
