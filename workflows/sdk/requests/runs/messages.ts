import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useWorkflowRunMessagesQuery(runId: MaybeRefOrGetter<string | undefined>) {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["listWorkflowRunMessages"][200], TanstackError>({
    queryKey: ["workflows", "run-messages", runId],
    enabled: () => Boolean(toValue(runId)),
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/runs/{runId}/messages", {
          params: { path: { runId: toValue(runId)! } },
        }),
      ),
  });
}
