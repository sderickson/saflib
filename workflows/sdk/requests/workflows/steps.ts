import { useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { toValue } from "vue";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

/**
 * Same as `useWorkflowRunStepsQuery`, but for a workflow/plan file that's
 * never been run — resolved straight from its definition instead of an
 * existing run's `workflow_ref`, so a sidebar/outline can show before any
 * run exists (see `RunView.vue`'s pre-run layout).
 */
export function useWorkflowStepsQuery(id: MaybeRefOrGetter<string | undefined>) {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["getWorkflowSteps"][200], TanstackError>({
    queryKey: ["workflows", "workflow-steps", id],
    enabled: () => Boolean(toValue(id)),
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/workflows/{id}/steps", { params: { path: { id: toValue(id)! } } }),
      ),
  });
}
