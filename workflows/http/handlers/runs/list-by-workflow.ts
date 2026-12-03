import { createHandler } from "@saflib/express";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { listByWorkflowRefWorkflowRun } from "@saflib/workflows-db";
import { isRunAdvancing } from "@saflib/workflows";
import { workflowsHttpStorage } from "../../context.ts";
import { mapRunToWire } from "../../lib/map-run.ts";
import { wasRunCancelled } from "../../lib/run-cancellation.ts";

export const listWorkflowRunsHandler = createHandler(async (req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const id = req.params.id as string;

  const { result: runs, error } = await listByWorkflowRefWorkflowRun(ctx.dbKey, {
    workflow_ref: id,
  });
  if (error) throw error;

  const response: WorkflowsResponseBody["listWorkflowRuns"][200] = {
    runs: await Promise.all(
      runs.map(async (run) =>
        mapRunToWire(run, isRunAdvancing(ctx.dbKey, run.id), await wasRunCancelled(ctx.dbKey, run)),
      ),
    ),
  };
  res.status(200).json(response);
});
