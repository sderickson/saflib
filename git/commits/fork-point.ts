import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "../errors/git-command-error.ts";
import { isAncestor } from "./is-ancestor.ts";
import { mergeBase } from "./merge-base.ts";

/**
 * Where `head` forked from the branch `base`: the merge base, taken from
 * `origin/<base>` when the local branch is missing or behind it. A stale
 * local `main` would otherwise make everything merged since look like the
 * branch's own work.
 */
export function forkPoint(
  repoRoot: string,
  base: string,
  head: string,
): ReturnsError<string, GitCommandError> {
  const local = mergeBase(repoRoot, base, head);
  const remote = mergeBase(repoRoot, `refs/remotes/origin/${base}`, head);
  if (remote.error) return local;
  if (local.error) return remote;
  const behind = isAncestor(repoRoot, local.result, remote.result);
  if (behind.error) return { error: behind.error };
  return behind.result ? remote : local;
}
