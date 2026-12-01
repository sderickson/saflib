import { createHandler } from "@saflib/express";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { workflowsHttpStorage } from "../../context.ts";

export const listWorkflowsHandler = createHandler(async (_req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;

  const response: WorkflowsResponseBody["listWorkflows"][200] = {
    workflows: ctx.registry.map((def) => ({
      id: def.id,
      description: def.description,
      source: "code",
      // Wire schema is a generic passthrough (see workflow-summary.yaml).
      inputSchema: def.inputSchema as Record<string, unknown> | undefined,
    })),
  };
  res.status(200).json(response);
});
