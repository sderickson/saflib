import { useQuery } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useWorkflowsQuery() {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["listWorkflows"][200], TanstackError>({
    queryKey: ["workflows", "workflows"],
    queryFn: () => handleClientMethod(client.GET("/api/workflows", {})),
  });
}
