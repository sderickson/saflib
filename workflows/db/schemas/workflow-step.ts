import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import type { WorkflowStepStatus } from "@saflib/workflows-spec";

export type { WorkflowStepStatus };

/**
 * Runtime values for drizzle's enum column — kept in sync with
 * `@saflib/workflows-spec`'s `WorkflowStepStatus` schema by the
 * `Expect<Equal<>>` guard below.
 */
const workflowStepStatus = [
  "running",
  "success",
  "error",
  "awaiting_prompt",
  "awaiting_user",
] as const;
export type WorkflowStepStatusTest = Expect<
  Equal<(typeof workflowStepStatus)[number], WorkflowStepStatus>
>;

export interface WorkflowStepEntity {
  id: string;
  run_id: string;
  step_index: number;
  kind: string;
  /**
   * Human-readable summary of what this step did, e.g. `npm run
   * typecheck` or `update: schema` — same text as its commit message
   * label. Null until the step finishes, or if its input never resolved.
   */
  label: string | null;
  status: WorkflowStepStatus;
  result: Record<string, unknown> | null;
  error: string | null;
  /**
   * The commit holding this step's changes, from when each step committed.
   * Steps now stage instead (see `checkpoint_tree`), so this is null for
   * new runs; their changes are in the run's one commit (`completion_hash`).
   */
  commit_hash: string | null;
  /**
   * The index's tree after this step staged its changes: its checkpoint.
   * Null when the step changed nothing (most command steps), failed, or
   * predates staging.
   */
  checkpoint_tree: string | null;
  /**
   * Files this step changed outside its run's declared scope,
   * relative to the repo root. Null when the run declares no scope, or the
   * step changed nothing outside it.
   */
  unexpected_files: string[] | null;
  started_at: Date;
  finished_at: Date | null;
}

export const workflowStepTable = sqliteTable(
  "workflow_step",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    run_id: text("run_id").notNull(),
    step_index: integer("step_index").notNull(),
    kind: text("kind").notNull(),
    label: text("label"),
    status: text("status", { enum: workflowStepStatus }).notNull(),
    result: text("result", { mode: "json" }).$type<Record<
      string,
      unknown
    > | null>(),
    error: text("error"),
    commit_hash: text("commit_hash"),
    checkpoint_tree: text("checkpoint_tree"),
    unexpected_files: text("unexpected_files", { mode: "json" }).$type<
      string[] | null
    >(),
    started_at: integer("started_at", { mode: "timestamp" }).notNull(),
    finished_at: integer("finished_at", { mode: "timestamp" }),
  },
  (table) => [
    index("workflow_step_run_id_idx").on(table.run_id),
    index("workflow_step_run_id_step_index_idx").on(
      table.run_id,
      table.step_index,
    ),
  ],
);

export type WorkflowStepEntityTest = Expect<
  Equal<WorkflowStepEntity, typeof workflowStepTable.$inferSelect>
>;
