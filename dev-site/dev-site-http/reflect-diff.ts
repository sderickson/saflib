import type { DbKey } from "@saflib/drizzle";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import {
  getByIdWorkflowRun,
  getChildByParentStepWorkflowRun,
  listByRunWorkflowStep,
  WorkflowRunNotFoundError,
} from "@saflib/workflows-db";
import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "@saflib/git/errors/git-command-error";
import type { AnalyzeCommitOptions } from "./analyze-commit.ts";
import { diffHashesEphemeral } from "./ephemeral-diff.ts";
import type { CommitDiff } from "./diff-commits.ts";

export class MissingBaseCommitHashError extends Error {
  constructor() {
    super("This run has no base_commit_hash — its cwd wasn't inside a git repo when it started.");
  }
}

export type ReflectDiffError = GitCommandError | WorkflowRunNotFoundError | MissingBaseCommitHashError;
export type ReflectDiffResult = ReturnsError<
  { commit_diff: CommitDiff; is_final: boolean },
  ReflectDiffError
>;

/**
 * The tree staged after the run's most recent step that changed something,
 * looking into nested runs (they stage into the same index). Null when no
 * step has staged anything yet.
 */
export async function latestCheckpointTree(dbKey: DbKey, runId: string): Promise<string | null> {
  const { result: steps } = await listByRunWorkflowStep(dbKey, { run_id: runId });
  const ordered = [...(steps ?? [])].sort(
    (a, b) => a.step_index - b.step_index || a.started_at.getTime() - b.started_at.getTime(),
  );
  let latest: string | null = null;
  for (const step of ordered) {
    if (step.kind === "call-workflow") {
      const { result: child } = await getChildByParentStepWorkflowRun(dbKey, {
        parent_run_id: runId,
        parent_step_index: step.step_index,
      });
      if (child) latest = (await latestCheckpointTree(dbKey, child.id)) ?? latest;
    }
    if (step.checkpoint_tree) latest = step.checkpoint_tree;
  }
  return latest;
}

/**
 * A `CommitDiff` of what a run actually changed: `base_commit_hash` (HEAD
 * when it started) to `completion_hash` (the run's one commit, made when it
 * finished). Both are fixed, so this stays correct whatever lands in the
 * repo afterward.
 *
 * For a run that hasn't reached `done` yet, it diffs to the tree its latest
 * step staged (steps stage their work rather than committing it), or to
 * the live `HEAD` when nothing is staged yet. `is_final: false` marks that
 * as a "so far" view.
 */
export async function reflectRunDiff(
  workflowsDbKey: DbKey,
  devSiteDbKey: DbKey,
  runId: string,
  repo: AnalyzeCommitOptions,
): Promise<ReflectDiffResult> {
  const { result: run, error: getError } = await getByIdWorkflowRun(workflowsDbKey, { id: runId });
  if (getError) return { error: getError };

  if (!run.base_commit_hash) return { error: new MissingBaseCommitHashError() };

  let toHash = run.completion_hash;
  const is_final = toHash !== null;
  toHash ??= await latestCheckpointTree(workflowsDbKey, run.id);
  if (!toHash) {
    const { result: liveHead, error: refError } = resolveRef(repo.repo_root, "HEAD");
    if (refError) return { error: refError };
    toHash = liveHead!;
  }

  const commit_diff = await diffHashesEphemeral(devSiteDbKey, run.base_commit_hash, toHash, repo);
  return { result: { commit_diff, is_final } };
}
