import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { execGit } from "#internal/exec-git.ts";
import { limitDiff } from "#internal/limit-diff.ts";

/**
 * What some of the commits in `base..head` did to one file, as a unified
 * diff. Commits in a row that touch the file make one diff; when others
 * changed it in between, each run gets its own, so their changes aren't
 * shown. Merge commits are skipped, as are commits outside `base..head`.
 */
export function diffCommits(
  repoRoot: string,
  base: string,
  head: string,
  commits: string[],
  path: string,
  options?: { maxBytes?: number },
): ReturnsError<{ text: string; truncated: boolean }, GitCommandError> {
  const { result: log, error } = execGit(repoRoot, [
    "log", "--format=%H", "--raw", "--no-abbrev", "--no-renames", "--no-merges",
    "--full-history", "--topo-order", "--reverse", `${base}..${head}`, "--", path,
  ]);
  if (error) return { error };

  const wanted = new Set(commits);
  const runs: { from: string; to: string; before: string; after: string }[] = [];
  let commit = "";
  for (const line of log.split("\n")) {
    if (/^[0-9a-f]{40,64}$/.test(line)) commit = line;
    const blobs = /^:\d+ \d+ ([0-9a-f]+) ([0-9a-f]+) /.exec(line);
    if (!blobs || !wanted.has(commit)) continue;
    const [, before, after] = blobs as unknown as [string, string, string];
    const last = runs.at(-1);
    // It picks up the file as this feature left it, so nothing came between.
    if (last?.after === before) Object.assign(last, { to: commit, after });
    else runs.push({ from: commit, to: commit, before, after });
  }

  let text = "";
  for (const run of runs) {
    const diff = execGit(repoRoot, ["diff", `${run.from}^`, run.to, "--", path]);
    if (diff.error) return { error: diff.error };
    text += diff.result;
  }
  return { result: limitDiff(text, options?.maxBytes) };
}
