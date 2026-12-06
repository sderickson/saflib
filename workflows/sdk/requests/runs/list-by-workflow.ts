import { useQueries, useQuery } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { computed, toValue } from "vue";
import type { WorkflowsResponseBody } from "@saflib/workflows-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createWorkflowsClient } from "#internal/client.ts";

export function useWorkflowRunsQuery(id: MaybeRefOrGetter<string | undefined>) {
  const client = createWorkflowsClient();
  return useQuery<WorkflowsResponseBody["listWorkflowRuns"][200], TanstackError>({
    queryKey: ["workflows", "workflow-runs", id],
    enabled: () => Boolean(toValue(id)),
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/workflows/{id}/runs", { params: { path: { id: toValue(id)! } } }),
      ),
    refetchInterval: (query) =>
      query.state.data?.runs[0]?.is_advancing === true ? 2_000 : false,
  });
}

/**
 * Each file's most recent run id, in the same order as `filePaths()` —
 * for chaining a preview onto earlier phases (see `PlansPage.vue`, which
 * is the only thing that knows "sibling plan files in this folder").
 * `undefined` entries mean that file has never been run.
 *
 * `queries` must be a `computed` (not a bare `() => …` getter):
 * `@tanstack/vue-query` ≤5.85 only `unref`s the option, so a function
 * becomes `function.map is not a function` at runtime (5.92+ accepts
 * either form). The docker image currently resolves to 5.85.x.
 */
export function useSiblingMostRecentRunIds(filePaths: () => string[]) {
  const client = createWorkflowsClient();
  const results = useQueries({
    queries: computed(() => {
      const paths = filePaths();
      const list = Array.isArray(paths) ? paths : [];
      return list.map((id) => ({
        queryKey: ["workflows", "workflow-runs", id] as const,
        queryFn: () =>
          handleClientMethod(
            client.GET("/api/workflows/{id}/runs", { params: { path: { id } } }),
          ),
      }));
    }),
  });
  return computed(() =>
    (Array.isArray(results.value) ? results.value : []).map(
      (r) => (r.data as WorkflowsResponseBody["listWorkflowRuns"][200] | undefined)?.runs[0]
        ?.id,
    ),
  );
}

export function useLatestWorkflowRuns(filePaths: () => string[]) {
  const client = createWorkflowsClient();
  const results = useQueries({
    queries: computed(() => {
      const paths = filePaths();
      const list = Array.isArray(paths) ? paths : [];
      return list.map((id) => ({
        queryKey: ["workflows", "workflow-runs", id] as const,
        queryFn: () =>
          handleClientMethod(
            client.GET("/api/workflows/{id}/runs", { params: { path: { id } } }),
          ),
      }));
    }),
  });
  return computed(() => {
    const paths = filePaths();
    const list = Array.isArray(paths) ? paths : [];
    const rows = Array.isArray(results.value) ? results.value : [];
    const byPath = new Map<string, WorkflowsResponseBody["listWorkflowRuns"][200]["runs"][number]>();
    list.forEach((path, i) => {
      const run = (rows[i]?.data as WorkflowsResponseBody["listWorkflowRuns"][200] | undefined)
        ?.runs[0];
      if (run) byPath.set(path, run);
    });
    return byPath;
  });
}
