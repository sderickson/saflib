import { createHandler } from "@saflib/express";
import type {
  WorkflowsRequestBody,
  WorkflowsResponseBody,
} from "@saflib/workflows-spec";
import { workflowsHttpStorage } from "../../context.ts";
import { getRunDriver } from "../../lib/run-driver.ts";

export const driveWorkflowRunHandler = createHandler(async (req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const runId = req.params.runId as string;
  const { mode, ...options } = req.body as WorkflowsRequestBody["driveWorkflowRun"];

  const drive = await getRunDriver(ctx.dbKey).drive(ctx, runId, mode, options);

  const response: WorkflowsResponseBody["driveWorkflowRun"][202] = { drive };
  res.status(202).json(response);
});
