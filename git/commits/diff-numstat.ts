import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

export interface GitNumstat {
  path: string;
  /** Set for renames (`git diff -M`). */
  oldPath?: string;
  /** Null for binary files. */
  added: number | null;
  removed: number | null;
}

/**
 * Lines added and removed per file from `fromRef` to `toRef`, with renames
 * detected (`git diff --numstat -z -M`). One git call for the whole diff.
 */
export function diffNumstat(
  repoRoot: string,
  fromRef: string,
  toRef: string,
): ReturnsError<GitNumstat[], GitCommandError> {
  const { result, error } = execGit(repoRoot, ["diff", "--numstat", "-z", "-M", fromRef, toRef]);
  if (error) return { error };
  return { result: parseNumstatZ(result) };
}

/**
 * `-z` numstat: `added\tremoved\tpath\0`, or for a rename
 * `added\tremoved\t\0old\0new\0`.
 */
export function parseNumstatZ(stdout: string): GitNumstat[] {
  const parts = stdout.split("\0");
  const out: GitNumstat[] = [];
  for (let i = 0; i < parts.length; i++) {
    const head = parts[i]!;
    if (!head) continue;
    const m = /^(-|\d+)\t(-|\d+)\t(.*)$/.exec(head);
    if (!m) continue;
    const added = m[1] === "-" ? null : Number(m[1]);
    const removed = m[2] === "-" ? null : Number(m[2]);
    if (m[3]) {
      out.push({ path: m[3], added, removed });
    } else {
      const oldPath = parts[++i] ?? "";
      const path = parts[++i] ?? "";
      out.push({ path, oldPath, added, removed });
    }
  }
  return out;
}
