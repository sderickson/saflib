import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

/**
 * Writes `message` as `commit`'s note under `refs/notes/<ref>`, replacing
 * any earlier one. Notes annotate a commit without changing its hash.
 */
export function addNote(
  repoRoot: string,
  options: { ref: string; commit: string; message: string },
): ReturnsError<true, GitCommandError> {
  const { error } = execGit(repoRoot, ["notes", `--ref=${options.ref}`, "add", "-f", "-m", options.message, options.commit]);
  if (error) return { error };
  return { result: true };
}

/** `commit`'s note under `refs/notes/<ref>`, or null when it has none. */
export function readNote(repoRoot: string, ref: string, commit: string): ReturnsError<string | null, GitCommandError> {
  const { result, error } = execGit(repoRoot, ["notes", `--ref=${ref}`, "show", commit]);
  if (error) {
    // `notes show` exits 1 when the commit has no note.
    if (error.exitCode === 1) return { result: null };
    return { error };
  }
  return { result: result.trimEnd() };
}
