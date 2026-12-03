import { createHandler } from "@saflib/express";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { listDirectMessagesWorkflowLog } from "@saflib/workflows-db";
import { FREEFORM_MESSAGE_MARKER } from "@saflib/workflows";
import { workflowsHttpStorage } from "../../context.ts";
import { mapLogToWire } from "../../lib/map-log.ts";

export const listWorkflowRunMessagesHandler = createHandler(async (req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const runId = req.params.runId as string;

  const { result, error } = await listDirectMessagesWorkflowLog(ctx.dbKey, {
    run_id: runId,
    marker: FREEFORM_MESSAGE_MARKER,
  });
  if (error) throw error satisfies never;

  const response: WorkflowsResponseBody["listWorkflowRunMessages"][200] = {
    messages: result.map(mapLogToWire),
  };
  res.status(200).json(response);
});
