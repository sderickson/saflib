import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { JobsServiceResponseBody, paths } from "@saflib/jobs-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The list's filters: the route's query parameters. */
export type ListJobsQuery = NonNullable<paths["/jobs"]["get"]["parameters"]["query"]>;

/** Jobs matching `filters`; refetches when they change, and waits while `enabled` is false. */
export function useListJobs(filters: MaybeRefOrGetter<ListJobsQuery> = {}, options: { enabled?: MaybeRefOrGetter<boolean> } = {}) {
  const client = getClient();
  const resolvedFilters = computed(() => toValue(filters));
  return useQuery<JobsServiceResponseBody["listJobs"][200], TanstackError>({
    queryKey: ["jobs", "list", resolvedFilters],
    enabled: computed(() => toValue(options.enabled ?? true)),
    queryFn: () => handleClientMethod(client.GET("/jobs", { params: { query: resolvedFilters.value } })),
  });
}
