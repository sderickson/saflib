import type { ReturnsError } from "@saflib/utils";
import { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";

const FIELD_SEP = "\x1f";
const RECORD_SEP = "\x1e";

/**
 * Walk commits on `ref` (default `HEAD`), newest first — same order as
 * `git log`. Uses `--first-parent` so merge commits don't fan the walk out.
 *
 * Field format is controlled here so callers never parse raw git pretty-format
 * strings themselves.
 */
export function log(
  repoRoot: string,
  options: LogOptions = {},
): ReturnsError<GitCommit[], GitCommandError> {
  const ref = options.ref ?? "HEAD";
  const range = options.since ? `${options.since}..${ref}` : ref;

  const args = [
    "log",
    "--first-parent",
    `--pretty=format:%H${FIELD_SEP}%P${FIELD_SEP}%aI${FIELD_SEP}%s${RECORD_SEP}`,
  ];
  if (options.limit !== undefined) {
    args.push(`-n${options.limit}`);
  }
  args.push(range);

  const { result: stdout, error } = execGit(repoRoot, args);
  if (error) {
    return { error };
  }

  const commits: GitCommit[] = [];
  const records = stdout.split(RECORD_SEP);
  for (const record of records) {
    const trimmed = record.replace(/^\n+/, "").trimEnd();
    if (!trimmed) continue;
    const [hash, parents, authoredAt, subject] = trimmed.split(FIELD_SEP);
    if (!hash || !authoredAt || subject === undefined) {
      return {
        error: new GitCommandError(
          `Unparseable git log record: ${JSON.stringify(trimmed)}`,
          { args, stderr: "" },
        ),
      };
    }
    commits.push({
      hash,
      parentHashes: parents ? parents.split(" ").filter(Boolean) : [],
      authoredAt,
      subject,
    });
  }
  return { result: commits };
}

/** One commit returned by {@link log}. */
export interface GitCommit {
  /** Full 40-char commit object hash. */
  hash: string;
  /** Parent commit hashes (empty for the root commit). */
  parentHashes: string[];
  /** Author date as an ISO-8601 string (`%aI`). */
  authoredAt: string;
  /** First line of the commit message (`%s`). */
  subject: string;
}

export interface LogOptions {
  /**
   * Ref to walk (branch name, tag, or commit hash). Defaults to `"HEAD"`.
   * Walked with `--first-parent` so merge commits don't fan out.
   */
  ref?: string;
  /**
   * Exclusive lower bound as a commit hash: walks `since..ref` (commits reachable
   * from `ref` but not from `since`). This is a hash cursor, not git's date-based
   * `--since` flag — matching the "ingest commits since the last recorded one"
   * scan use case.
   */
  since?: string;
  /** Max commits to return (`-n`). */
  limit?: number;
}
