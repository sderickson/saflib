import { execGit } from "#internal/exec-git.ts";

/** The repo's main branch by name: the one `origin`'s HEAD names, else `main`. */
export function defaultBranch(repoRoot: string): string {
  const { result } = execGit(repoRoot, ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"]);
  return result?.trim().replace(/^origin\//, "") || "main";
}
