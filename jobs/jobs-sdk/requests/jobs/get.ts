import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { useQuery } from "@tanstack/vue-query";
import type { JobsServiceResponseBody } from "@saflib/jobs-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** One job by id; idle while there's no id. */
export function useGetJob(id: MaybeRefOrGetter<string | null | undefined>) {
  const client = getClient();
  const resolvedId = computed(() => toValue(id));
  return useQuery<JobsServiceResponseBody["getJob"][200], TanstackError>({
    queryKey: ["jobs", "get", resolvedId],
    enabled: computed(() => !!resolvedId.value),
    queryFn: () => {
      const jobId = resolvedId.value;
      if (!jobId) throw new Error("Job id is required");
      return handleClientMethod(client.GET("/jobs/{id}", { params: { path: { id: jobId } } }));
    },
  });
}
