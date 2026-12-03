import { createHandler } from "@saflib/express";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { workflowsHttpStorage } from "../../context.ts";
import { getRunDriver } from "../../lib/run-driver.ts";

export const getWorkflowDriveHandler = createHandler(async (_req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const drive = getRunDriver(ctx.dbKey).state;
  const response: WorkflowsResponseBody["getWorkflowDrive"][200] = drive ? { drive } : {};
  res.status(200).json(response);
});
