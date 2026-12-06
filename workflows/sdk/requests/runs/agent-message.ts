import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";
import { prependNewerRunLogs } from "#internal/run-logs.ts";

export interface SendFreeformAgentMessageVariables {
  runId: string;
  message: string;
}

export function useSendFreeformAgentMessageMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<
    WorkflowsResponseBody["sendFreeformAgentMessage"][200],
    TanstackError,
    SendFreeformAgentMessageVariables
  >({
    mutationFn: ({ runId, message }) =>
      handleClientMethod(
        client.POST("/api/runs/{runId}/agent-message", {
          params: { path: { runId } },
          body: { message },
        }),
      ),
    onMutate: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs"] });
    },
    onSuccess: (_data, { runId }) => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "run", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "run-messages", runId] });
      void prependNewerRunLogs(queryClient, runId);
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs"] });
    },
  });
}
