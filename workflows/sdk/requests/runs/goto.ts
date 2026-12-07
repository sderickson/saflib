import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export interface GotoWorkflowRunVariables {
  runId: string;
  /** Slash-separated step indices from the root (e.g. `2/4`). */
  path: string;
}

export function useGotoWorkflowRunMutation() {
  const client = createWorkflowsClient();
  const queryClient = useQueryClient();
  return useMutation<
    WorkflowsResponseBody["gotoWorkflowRun"][200],
    TanstackError,
    GotoWorkflowRunVariables
  >({
    mutationFn: ({ runId, path }) =>
      handleClientMethod(
        client.POST("/api/runs/{runId}/goto", {
          params: { path: { runId } },
          body: { path },
        }),
      ),
    onSuccess: (_data, { runId }) => {
      queryClient.invalidateQueries({ queryKey: ["workflows", "run", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "run-steps", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "run-step-tree", runId] });
      queryClient.invalidateQueries({ queryKey: ["workflows", "workflow-runs"] });
    },
  });
}
