import {
  createWorkflowRun,
  getByIdWorkflowRun,
  updateStatusAndStepWorkflowRun,
  createWorkflowStep,
  updateResultWorkflowStep,
  listByRunWorkflowStep,
  getChildByParentStepWorkflowRun,
} from "@saflib/workflows-db";
import type { DbKey, WorkflowRunEntity, WorkflowRunStatus } from "@saflib/workflows-db";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import { createOutputStream } from "./output.ts";
import { commitIfDirty, headCommitMessage, revertUncommittedChanges, stageCheckpoint } from "./git.ts";
import { verifyAfterRun } from "./verify-after-run.ts";
import { findUnexpectedFiles } from "./expected-files.ts";
import { summarizeStepInput } from "./describe-steps.ts";
import { buildRunCommitMessage, type RunCommitStep } from "./commit-message.ts";
import { withRunLock, RUN_LOCK_MESSAGE, getActiveLockHolder } from "./run-lock.ts";
import { withWorkspace, type WorkflowWorkspaceConfig } from "./workspace.ts";
import { toWorkspacePath } from "./workspace-context.ts";
import type {
  AgentConfig,
  StepFn,
  StepOutcome,
  StepResult,
  WorkflowContext,
  WorkflowDefinition,
  WorkflowRunMode,
  WorkflowStep,
} from "./types.ts";
import type { Readable } from "node:stream";

export function defineWorkflow<Input, C>(
  def: WorkflowDefinition<Input, C>,
): WorkflowDefinition<Input, C> {
  return def;
}

/** Builds one `WorkflowStep` from a step-primitive function and an input-builder. */
export function step<Input, C>(
  kind: string,
  fn: StepFn<Input>,
  input: (arg: { context: C }) => Input,
  options?: { pauseAfter?: boolean; pauseMessage?: string; expectedFiles?: string[] },
): WorkflowStep<C> {
  return {
    kind,
    input: input as (arg: { context: unknown }) => unknown,
    run: fn as StepFn<unknown>,
    pauseAfter: options?.pauseAfter,
    pauseMessage: options?.pauseMessage,
    expectedFiles: options?.expectedFiles,
  };
}

/** The paths a nested run's parent leaves alone, so the child does too. */
async function parentPreservedPaths(dbKey: DbKey, parentRunId: string): Promise<string[] | null> {
  const { result } = await getByIdWorkflowRun(dbKey, { id: parentRunId });
  return result?.preserved_paths ?? null;
}

/**
 * Records a new run of `def` (pending, at its first step) and returns its id.
 * Notes `HEAD` as the run's base commit when `cwd` is in a git repo, and the
 * paths the run leaves alone (`preservedPaths`, or a nested run's parent's).
 */
export async function createRun(
  dbKey: DbKey,
  def: WorkflowDefinition<any, any>,
  opts: {
    input: Record<string, unknown>;
    cwd: string;
    mode: WorkflowRunMode;
    agentConfig?: AgentConfig;
    skipTodos?: boolean;
    /** Set by `call-workflow` when this run is a nested child of another. */
    parentRunId?: string;
    parentStepIndex?: number;
    /**
     * Paths already uncommitted at kickoff, which the run leaves alone (see
     * `preserved_paths`). A nested run inherits its parent's.
     */
    preservedPaths?: string[] | null;
  },
): Promise<string> {
  // Best-effort, not fatal: `cwd` might not be inside a git repo (a scratch
  // dir in tests, say) — `resolveRef` just needs *any* path inside the
  // repo, not necessarily its root, since git walks up to find `.git`
  // itself. Bookends the run — see `base_commit_hash`'s own doc comment.
  const { result: baseCommitHash } = resolveRef(opts.cwd, "HEAD");

  const { result, error } = await createWorkflowRun(dbKey, {
    workflow_source: "code",
    workflow_ref: def.id,
    input: opts.input,
    mode: opts.mode,
    skip_todos: opts.skipTodos ?? false,
    cwd: opts.cwd,
    agent_config: opts.agentConfig ?? null,
    base_commit_hash: baseCommitHash ?? null,
    parent_run_id: opts.parentRunId ?? null,
    parent_step_index: opts.parentStepIndex ?? null,
    preserved_paths: opts.preservedPaths !== undefined
      ? opts.preservedPaths
      : opts.parentRunId
        ? await parentPreservedPaths(dbKey, opts.parentRunId)
        : null,
    now: new Date(),
  });
  if (error) throw error;
  return result.id;
}

function statusForStepResult(status: StepOutcome["status"]): WorkflowRunStatus {
  switch (status) {
    case "success":
      return "running";
    case "error":
      return "failed";
    case "awaiting_prompt":
      return "awaiting_prompt";
    case "awaiting_user":
      return "awaiting_user";
  }
}

export interface AdvanceRunOptions {
  /**
   * Discard uncommitted changes in the run's repo (see
   * `revertUncommittedChanges`) before (re-)running the current step —
   * for retrying a just-failed step from a clean slate instead of on top
   * of whatever it left behind.
   */
  revert?: boolean;
  /**
   * Skip the current step entirely instead of running it: commits
   * whatever's currently dirty (if anything) and advances past it, same
   * as a successful run of it.
   */
  skip?: boolean;
  /** See `WorkflowContext.extraPrompt`. Ignored when `skip` is set (nothing gets prompted). */
  extraPrompt?: string;
  /**
   * Run the step in this workspace clone instead of in place (see
   * `workspace.ts`). Pass it only for root advances; nested `call-workflow`
   * advances run inside the root's sync.
   */
  workspace?: WorkflowWorkspaceConfig;
}

/**
 * Runs exactly one step of a run — the only execution entry point lib
 * exposes. Never loops, never decides whether to keep going; the caller
 * drains `output` and inspects `result` to decide what to do next.
 */
export function advanceRun(
  dbKey: DbKey,
  def: WorkflowDefinition<any, any>,
  runId: string,
  options?: AdvanceRunOptions,
): { output: Readable; result: Promise<StepResult> } {
  const { stream, write, end } = createOutputStream();

  // Locked out entirely — no step row created, no run state touched — if
  // another root `advanceRun` call is already doing real work. See
  // `run-lock.ts` for why: this system's git integration is repo-wide and
  // not safe under concurrent steps. Nested calls (a `call-workflow`
  // step's own `advanceRun` for its child) are reentrant and pass through.
  const workspace = options?.workspace;
  const resultPromise = withRunLock(dbKey, runId, async (): Promise<StepResult> => {
    if (!workspace) return runStep(dbKey, def, runId, write, options);
    try {
      return await withWorkspace(workspace, runId, write, () => runStep(dbKey, def, runId, write, options));
    } catch (error) {
      // Sync in failed (the step never ran), or the step itself threw.
      return { status: "error", message: error instanceof Error ? error.message : String(error) };
    }
  })
    .then((outcome): StepResult => (outcome.locked ? { status: "error", message: RUN_LOCK_MESSAGE } : outcome.result))
    .finally(end);

  return { output: stream, result: resultPromise };
}

/**
 * Whether `runId` (a *root* run — this is `undefined`/`false` for a
 * nested child's own id, since nested calls don't re-label the lock; see
 * `withRunLock`'s reentrancy) is currently being advanced somewhere in
 * this process, right now — including while a nested `call-workflow`
 * descendant is the one actually doing the work. Reflects live server
 * state rather than any one client's own (page-reload-fragile) notion of
 * "is my request still pending" — e.g. a `GET /runs/:id` response can use
 * this to tell a freshly-reloaded page "yes, a step really is in progress
 * right now" even though its own `status` field is still whatever it was
 * after the *last completed* step.
 */
/** Every successful step a run took, nested runs' steps under their caller's address. */
async function collectRunSteps(dbKey: DbKey, runId: string, prefix: number[] = []): Promise<RunCommitStep[]> {
  const { result: rows } = await listByRunWorkflowStep(dbKey, { run_id: runId });
  // The last attempt at each step (retries leave earlier rows), if it succeeded.
  const last = new Map<number, NonNullable<typeof rows>[number]>();
  for (const row of rows ?? []) last.set(row.step_index, row);
  const steps: RunCommitStep[] = [];
  for (const [index, row] of [...last.entries()].sort(([a], [b]) => a - b)) {
    if (row.status !== "success") continue;
    const address = [...prefix, index + 1];
    steps.push({ address: address.join("."), label: row.label ?? row.kind });
    if (row.kind === "call-workflow") {
      const { result: child } = await getChildByParentStepWorkflowRun(dbKey, { parent_run_id: runId, parent_step_index: index });
      if (child) steps.push(...(await collectRunSteps(dbKey, child.id, address)));
    }
  }
  return steps;
}

/**
 * Commits a finished root run's work (staged step by step) as one commit,
 * and returns the hash to record as its `completion_hash`. A nested run
 * leaves its work staged for its root. Returns an error message when the
 * commit fails (e.g. a pre-commit hook), so the run isn't marked done.
 */
async function finishRun(
  dbKey: DbKey,
  run: WorkflowRunEntity,
  write: (chunk: Parameters<WorkflowContext["log"]>[0]) => void,
): Promise<{ hash: string | null } | { error: string }> {
  if (run.parent_run_id === null) {
    try {
      const message = buildRunCommitMessage({
        root: { id: run.id, workflow_ref: run.workflow_ref, input: run.input, parent_step_index: null, cwd: run.cwd },
        steps: await collectRunSteps(dbKey, run.id),
      });
      // A retry after saf-verify failed folds the agent's fixes into the
      // run's own commit (HEAD, found by its Workflow-Run trailer), so a
      // run still lands as one commit.
      const head = await headCommitMessage(run.cwd);
      const amend = head !== null && head.includes(`Workflow-Run: ${run.id}`);
      const timings: Array<{ command: string; ms: number }> = [];
      if (
        await commitIfDirty(run.cwd, message, (command, ms) => timings.push({ command, ms }), undefined, { amend, preserved: run.preserved_paths })
      ) {
        write({
          channel: "tool",
          level: "info",
          content: `${amend ? "Amended" : "Committed"}: ${message.split("\n")[0]} ${formatCommitTimings(timings)}`,
        });
      }
      const verified = verifyAfterRun(run.cwd);
      if (verified && !verified.ok) {
        return {
          error: `saf-verify found problems on the run's commit. Fix them, then run 'saf-workflow next': the fixes are committed and verify runs again.\n\n${verified.report}`,
        };
      }
      if (verified) write({ channel: "tool", level: "info", content: "saf-verify passed on the run's commit." });
    } catch (error) {
      return { error: `The run finished but its commit failed: ${error instanceof Error ? error.message : String(error)}` };
    }
  }
  return { hash: resolveRef(run.cwd, "HEAD").result ?? null };
}

export function isRunAdvancing(dbKey: DbKey, runId: string): boolean {
  return getActiveLockHolder(dbKey)?.label === runId;
}

async function runStep(
  dbKey: DbKey,
  def: WorkflowDefinition<any, any>,
  runId: string,
  rawWrite: (chunk: Parameters<WorkflowContext["log"]>[0]) => void,
  options?: AdvanceRunOptions,
): Promise<StepResult> {
  const { result: storedRun, error: runError } = await getByIdWorkflowRun(dbKey, {
    id: runId,
  });
  if (runError) throw runError;
  // Run rows keep checkout paths; with a workspace active, execute in the clone.
  const run = { ...storedRun, cwd: toWorkspacePath(storedRun.cwd) };

  const stepIndex = run.current_step_index;
  const step = def.steps[stepIndex];
  // Stamp each chunk with where it came from, unless a nested child run
  // (forwarded up by `call-workflow`) already stamped its own.
  const write: typeof rawWrite = (chunk) =>
    rawWrite({
      ...chunk,
      sourceRunId: chunk.sourceRunId ?? runId,
      sourceStepIndex: chunk.sourceStepIndex ?? stepIndex,
    });
  if (!step) {
    // Past the last step — e.g. the on-disk workflow was shortened after
    // this run advanced, or the row was left mid-flight. Persist `done` so
    // the run does not stay `running` forever while `/advance` keeps
    // returning `{ status: "done" }` without updating the row.
    if (run.status !== "done") {
      const finished = await finishRun(dbKey, run, write);
      if ("error" in finished) return { status: "error", message: finished.error };
      await updateStatusAndStepWorkflowRun(dbKey, {
        id: runId,
        status: "done",
        current_step_index: stepIndex,
        completion_hash: finished.hash,
        now: new Date(),
      });
    }
    return { status: "done" };
  }

  if (options?.revert) {
    try {
      await revertUncommittedChanges(run.cwd, run.preserved_paths);
    } catch (error) {
      return {
        status: "error",
        message: `Failed to revert uncommitted changes before retrying: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  const { result: priorSteps, error: priorError } = await listByRunWorkflowStep(
    dbKey,
    { run_id: runId },
  );
  if (priorError) throw priorError;

  let cwd = run.cwd;
  const copiedFiles: Record<string, string> = {};
  for (const priorStep of priorSteps ?? []) {
    if (priorStep.status !== "success" || !priorStep.result) continue;
    const r = priorStep.result as { copiedFiles?: Record<string, string>; newCwd?: string };
    if (r.copiedFiles) {
      for (const [key, file] of Object.entries(r.copiedFiles)) copiedFiles[key] = toWorkspacePath(file);
    }
    if (r.newCwd) cwd = toWorkspacePath(r.newCwd);
  }
  const isResume = (priorSteps ?? []).some((s) => s.step_index === stepIndex);
  const expectedFiles = def.steps.flatMap((s) => s.expectedFiles ?? []);

  const now = new Date();
  const { result: stepRow, error: stepCreateError } = await createWorkflowStep(
    dbKey,
    { run_id: runId, step_index: stepIndex, kind: step.kind, now },
  );
  if (stepCreateError) throw stepCreateError;

  // `def.context()` and `step.input()` run inside this try, not before it —
  // some workflows validate input from inside `context()` (e.g.
  // `drizzle/update-schema`'s plural-table-name check) and throw
  // synchronously. That used to happen *before* the step row above was
  // created and before the run's status/step were ever persisted, so a
  // context-level failure left the run stuck at its original "pending"
  // status forever — invisible to callers checking `status === "failed"`
  // (see `call-workflow.ts`'s retry-refreshes-stale-input logic, which
  // silently never fired for this failure mode) and to anyone retrying,
  // since the retry saw no recorded failure to react to.
  let stepInput: unknown;
  let stepResult: StepOutcome;
  if (options?.skip) {
    stepResult = { status: "success", result: { skipped: true } };
  } else {
    try {
      const context = def.context({ input: run.input, cwd: run.cwd });
      const ctx: WorkflowContext = {
        runId,
        workflowId: def.id,
        stepIndex,
        dbKey,
        mode: run.mode,
        cwd,
        originalWorkingDirectory: run.cwd,
        agentConfig: run.agent_config ?? undefined,
        copiedFiles,
        expectedFiles,
        skipTodos: run.skip_todos,
        isResume,
        extraPrompt: options?.skip ? undefined : options?.extraPrompt,
        log: write,
      };
      stepInput = step.input({ context });
      stepResult = await step.run(stepInput, ctx);
    } catch (error) {
      stepResult = {
        status: "error",
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }

  const label = summarizeStepInput(step.kind, stepInput) ?? step.kind;
  let checkpointTree: string | null | undefined;
  let unexpectedFiles: string[] | null | undefined;
  if (stepResult.status === "success") {
    try {
      const timings: Array<{ command: string; ms: number }> = [];
      const staged = await stageCheckpoint(
        run.cwd,
        (command, ms) => timings.push({ command, ms }),
        run.preserved_paths,
      );
      if (staged) {
        checkpointTree = staged.tree;
        write({
          channel: "tool",
          level: "info",
          content: `Staged: ${def.id} ${options?.skip ? "skip " : ""}${label} ${formatCommitTimings(timings)}`,
        });
      }
      if (staged && expectedFiles.length > 0) {
        const stepCopied = (stepResult.result as { copiedFiles?: Record<string, string> } | undefined)
          ?.copiedFiles;
        const unexpected = findUnexpectedFiles({
          changedFiles: staged.files,
          repoRoot: staged.repoRoot,
          runCwd: run.cwd,
          expectedFiles,
          copiedFiles: [
            ...Object.values(copiedFiles),
            ...Object.values(stepCopied ?? {}).map((file) => toWorkspacePath(file)),
          ],
        });
        if (unexpected.length > 0) {
          unexpectedFiles = unexpected;
          write({
            channel: "tool",
            level: "warn",
            content: `Changed files outside this run's expected files:\n${unexpected.map((file) => `- ${file}`).join("\n")}`,
          });
        }
      }
    } catch (error) {
      // The revert/skip/retry recovery flow (`options.revert`,
      // `call-workflow.ts`'s stale-input refresh on a *failed* child, etc.)
      // assumes every successful step leaves its work staged before the
      // next step runs: a revert goes back to the index. A staging failure
      // breaks that, so treat it as the step failing rather than letting
      // the run go on with unattributed changes.
      stepResult = {
        status: "error",
        message: `Step succeeded but failed to stage its changes: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  const finishedAt = new Date();
  await updateResultWorkflowStep(dbKey, {
    id: stepRow.id,
    status: stepResult.status === "success" ? "success" : stepResult.status,
    result: "result" in stepResult ? (stepResult.result ?? null) : null,
    error: stepResult.status === "error" ? stepResult.message : null,
    label,
    checkpoint_tree: checkpointTree,
    unexpected_files: unexpectedFiles,
    now: finishedAt,
  });

  // `pauseAfter` commits and advances like a normal success, but the
  // outcome the caller sees is `awaiting_user` so CLI loops and the dev
  // site's play-workflow / play-plan modes stop for a person to review.
  // Skip does not pause — the person already chose to move on.
  const pausedForReview =
    step.pauseAfter === true && stepResult.status === "success" && !options?.skip;
  const reported: StepResult = pausedForReview
    ? {
        status: "awaiting_user",
        message: step.pauseMessage ?? "Paused. Review the result, then continue.",
      }
    : stepResult;

  const isLastStep = stepIndex + 1 >= def.steps.length;
  const nextStepIndex = stepResult.status === "success" ? stepIndex + 1 : stepIndex;
  const nextStatus: WorkflowRunStatus = pausedForReview
    ? "awaiting_user"
    : stepResult.status === "success" && isLastStep
      ? "done"
      : statusForStepResult(stepResult.status);

  // A finished root run commits its staged work now; `completion_hash` is
  // captured right after, once, rather than left to a later live `HEAD`
  // lookup that would drift as unrelated work lands afterward. If the
  // commit fails, the run stops past its last step, so advancing again
  // retries just the commit (the past-the-end path above).
  if (nextStatus === "done") {
    const finished = await finishRun(dbKey, run, write);
    if ("error" in finished) {
      await updateStatusAndStepWorkflowRun(dbKey, {
        id: runId,
        status: "failed",
        current_step_index: nextStepIndex,
        now: finishedAt,
      });
      return { status: "error", message: finished.error };
    }
    await updateStatusAndStepWorkflowRun(dbKey, {
      id: runId,
      status: nextStatus,
      current_step_index: nextStepIndex,
      completion_hash: finished.hash,
      now: finishedAt,
    });
    return reported;
  }

  await updateStatusAndStepWorkflowRun(dbKey, {
    id: runId,
    status: nextStatus,
    current_step_index: nextStepIndex,
    now: finishedAt,
  });

  return reported;
}

/** Commits slower than this name their slowest git command in the log. */
const SLOW_COMMIT_MS = 2000;

/**
 * `(0.8s)`, or `(11.2s; slowest: commit 7.9s)` for a slow commit — `commit`
 * includes the repo's pre-commit hooks. Steps commit before the next one
 * starts, so a slow commit reads as a slow workflow.
 */
export function formatCommitTimings(timings: Array<{ command: string; ms: number }>): string {
  const total = timings.reduce((sum, t) => sum + t.ms, 0);
  const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
  if (total < SLOW_COMMIT_MS || timings.length === 0) return `(${seconds(total)})`;
  const slowest = timings.reduce((a, b) => (b.ms > a.ms ? b : a));
  return `(${seconds(total)}; slowest: ${slowest.command} ${seconds(slowest.ms)})`;
}
