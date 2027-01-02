import { spawnSync } from "node:child_process";
import { RunnerError } from "./runner.ts";

/** Refuses when a branch isn't at the commit the developer was shown: they haven't seen the rest. */
export function requireCommit(repo: string, branch: string, commit: string): void {
  const found = spawnSync("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`], { cwd: repo, encoding: "utf8" });
  if (found.status !== 0) throw new RunnerError(409, `There's no branch ${branch} any more.`);
  const head = found.stdout.trim();
  if (head !== commit) throw new RunnerError(409, `${branch} is at ${head.slice(0, 9)} now, not ${commit.slice(0, 9)} as you were shown. Review what's new first.`);
}
