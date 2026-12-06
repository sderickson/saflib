import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsRequestBody, WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useCreateWorkflowRunMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<
    WorkflowsResponseBody["createWorkflowRun"][201],
    TanstackError,
    { id: string; body: WorkflowsRequestBody["createWorkflowRun"] }
  >({
    mutationFn: ({ id, body }) =>
      handleClientMethod(
        client.POST("/api/workflows/{id}/runs", { params: { path: { id } }, body }),
      ),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "run"] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs", id] });
    },
  });
}
