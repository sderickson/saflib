import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

/** One commit with its whole message, from {@link logMessages}. */
export interface CommitMessage {
  /** Full commit hash. */
  hash: string;
  /** Parent commit hashes; a merge's second is what it merged. */
  parentHashes: string[];
  /** When it was committed, as an ISO 8601 string (`%cI`). */
  committedAt: string;
  /** The message's first line. */
  subject: string;
  /** The rest of the message. */
  body: string;
}

/** Which commits {@link logMessages} lists. */
export interface LogMessagesOptions {
  /**
   * `merged`: what was merged into the branch itself, one commit each (its
   * merge commits, not those of the branches it merged). `work`: everything but
   * merges.
   */
  commits: "merged" | "work";
  /** Most commits to list. */
  limit?: number;
}

/** Commits in `range` (a ref, or `base..head`) with their messages, newest first. */
export function logMessages(repoRoot: string, range: string, options: LogMessagesOptions): ReturnsError<CommitMessage[], GitCommandError> {
  const which = options.commits === "merged" ? ["--first-parent", "--merges"] : ["--no-merges"];
  const limit = options.limit === undefined ? [] : [`-n${options.limit}`];
  const { result, error } = execGit(repoRoot, ["log", ...which, ...limit, "--format=%H%x1f%P%x1f%cI%x1f%s%x1f%b%x1e", "--end-of-options", range, "--"]);
  if (error) return { error };
  const records = result.split("\x1e").map((record) => record.trimStart()).filter(Boolean);
  return {
    result: records.map((record) => {
      const [hash, parents, committedAt, subject, body] = record.split("\x1f") as [string, string, string, string, string];
      return { hash, parentHashes: parents.split(" ").filter(Boolean), committedAt, subject, body: body.trim() };
    }),
  };
}
