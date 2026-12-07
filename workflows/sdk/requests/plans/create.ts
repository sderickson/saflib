import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsRequestBody, WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useCreatePlanMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<
    WorkflowsResponseBody["createPlan"][201],
    TanstackError,
    WorkflowsRequestBody["createPlan"]
  >({
    mutationFn: (body) => handleClientMethod(client.POST("/api/plans", { body })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "plans"] });
    },
  });
}
