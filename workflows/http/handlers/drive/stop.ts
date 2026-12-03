import { createHandler } from "@saflib/express";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { workflowsHttpStorage } from "../../context.ts";
import { getRunDriver } from "../../lib/run-driver.ts";

export const stopWorkflowDriveHandler = createHandler(async (_req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const drive = await getRunDriver(ctx.dbKey).stop(ctx.dbKey);
  const response: WorkflowsResponseBody["stopWorkflowDrive"][200] = drive ? { drive } : {};
  res.status(200).json(response);
});
