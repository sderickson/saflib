import { workflowsDbManager } from "../../instances.ts";
import { WorkflowStepNotFoundError } from "../../errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import {
  workflowStepTable,
  type WorkflowStepStatus,
} from "../../schemas/workflow-step.ts";
import { eq } from "drizzle-orm";

export type UpdateResultWorkflowStepParams = {
  id: (typeof workflowStepTable.$inferSelect)["id"];
  status: WorkflowStepStatus;
  result: Record<string, unknown> | null;
  error: string | null;
  /** See `WorkflowStepEntity.label`. Omit to leave it unchanged. */
  label?: string | null;
  /** See `WorkflowStepEntity.commit_hash`. Omit to leave it unchanged. */
  commit_hash?: string | null;
  /** See `WorkflowStepEntity.checkpoint_tree`. Omit to leave it unchanged. */
  checkpoint_tree?: string | null;
  /** See `WorkflowStepEntity.unexpected_files`. Omit to leave it unchanged. */
  unexpected_files?: string[] | null;
  now: Date;
};

export type UpdateResultWorkflowStepError = WorkflowStepNotFoundError;

export const updateResultWorkflowStep = queryWrapper(
  async (
    dbKey: DbKey,
    params: UpdateResultWorkflowStepParams,
  ): Promise<
    ReturnsError<
      typeof workflowStepTable.$inferSelect,
      UpdateResultWorkflowStepError
    >
  > => {
    const db = workflowsDbManager.get(dbKey)!;

    const updated = await db
      .update(workflowStepTable)
      .set({
        status: params.status,
        result: params.result,
        error: params.error,
        ...(params.label !== undefined ? { label: params.label } : {}),
        ...(params.commit_hash !== undefined ? { commit_hash: params.commit_hash } : {}),
        ...(params.checkpoint_tree !== undefined ? { checkpoint_tree: params.checkpoint_tree } : {}),
        ...(params.unexpected_files !== undefined
          ? { unexpected_files: params.unexpected_files }
          : {}),
        finished_at: params.now,
      })
      .where(eq(workflowStepTable.id, params.id))
      .returning();

    if (!updated[0]) {
      return { error: new WorkflowStepNotFoundError() };
    }

    return { result: updated[0] };
  },
);
