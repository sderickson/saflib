import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useWorkflowRunStepTreeQuery(
  runId: MaybeRefOrGetter<string | undefined>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["getWorkflowRunStepTree"][200], TanstackError>({
    queryKey: ["workflows", "run-step-tree", runId],
    enabled: () => Boolean(toValue(runId)) && toValue(enabled),
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/runs/{runId}/step-tree", {
          params: { path: { runId: toValue(runId)! } },
        }),
      ),
  });
}
