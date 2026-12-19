import type { WorkflowRunEntity } from "@saflib/workflows-db";
import type { WorkflowRun } from "@saflib/workflows-spec";

/**
 * Maps a `workflows-db` run row to the wire `WorkflowRun`: date fields
 * → ISO strings, plus `is_advancing` (see `engine.ts`'s `isRunAdvancing`)
 * and `was_cancelled` (see `run-cancellation.ts`'s `wasRunCancelled`),
 * neither of which is a DB column on this row. `preserved_paths` (the
 * files the run leaves alone) stays internal to the engine.
 */
export function mapRunToWire(
  run: WorkflowRunEntity,
  isAdvancing: boolean,
  wasCancelled: boolean,
): WorkflowRun {
  const { created_at, updated_at, logs_pruned_at, preserved_paths: _preserved, ...rest } = run;
  return {
    ...rest,
    created_at: created_at.toISOString(),
    updated_at: updated_at.toISOString(),
    logs_pruned_at: logs_pruned_at?.toISOString() ?? null,
    is_advancing: isAdvancing,
    was_cancelled: wasCancelled,
  };
}
