import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { getByIdWorkflowRun, WorkflowRunNotFoundError } from "@saflib/workflows-db";
import { isRunAdvancing } from "@saflib/workflows";
import { workflowsHttpStorage } from "../../context.ts";
import { mapRunToWire } from "../../lib/map-run.ts";
import { wasRunCancelled } from "../../lib/run-cancellation.ts";

export const getWorkflowRunHandler = createHandler(async (req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const runId = req.params.runId as string;

  const { result: run, error } = await getByIdWorkflowRun(ctx.dbKey, { id: runId });
  if (error) {
    switch (true) {
      case error instanceof WorkflowRunNotFoundError:
        throw createError(404, "Run not found");
      default:
        throw error satisfies never;
    }
  }

  const response: WorkflowsResponseBody["getWorkflowRun"][200] = {
    run: mapRunToWire(run, isRunAdvancing(ctx.dbKey, run.id), await wasRunCancelled(ctx.dbKey, run)),
  };
  res.status(200).json(response);
});
