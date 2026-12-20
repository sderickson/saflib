import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";
import { limitDiff } from "#internal/limit-diff.ts";

/**
 * Unified diff between two refs (`git diff from...to`), optionally scoped with a pathspec.
 */
export function diffRefs(
  repoRoot: string,
  fromRef: string,
  toRef: string,
  options?: { pathPrefix?: string; maxBytes?: number },
): ReturnsError<{ text: string; truncated: boolean }, GitCommandError> {
  const args = ["diff", `${fromRef}...${toRef}`];
  const prefix = options?.pathPrefix?.replace(/^\/+/, "").replace(/\/+$/, "").trim();
  if (prefix) {
    args.push("--", prefix);
  }
  const { result, error } = execGit(repoRoot, args);
  if (error) return { error };

  return { result: limitDiff(result, options?.maxBytes) };
}
