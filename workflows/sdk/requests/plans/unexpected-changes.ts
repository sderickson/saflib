import { useQuery } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

/** Steps of plan runs that changed files outside their run's declared scope. */
export function usePlanUnexpectedChangesQuery() {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["listPlanUnexpectedChanges"][200], TanstackError>({
    queryKey: ["workflows", "plan-unexpected-changes"],
    queryFn: () => handleClientMethod(client.GET("/api/plans/unexpected-changes", {})),
  });
}
