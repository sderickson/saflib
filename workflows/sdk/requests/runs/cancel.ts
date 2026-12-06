import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

/**
 * Stops the agent subprocess (if any) currently running for a run — the
 * in-flight `advance` request this races against resolves on its own once
 * the killed process exits (see `claude-agent.ts`); this call doesn't wait
 * for that, it only asks the process to stop.
 */
export function useCancelWorkflowRunMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<WorkflowsResponseBody["cancelWorkflowRun"][200], TanstackError, string>({
    mutationFn: (runId) =>
      handleClientMethod(
        client.POST("/api/runs/{runId}/cancel", { params: { path: { runId } } }),
      ),
    onSuccess: (_data, runId) => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "run", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs"] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "run-logs", runId] });
    },
  });
}
