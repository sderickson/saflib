import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { ISSUES_KEY } from "#internal/keys.ts";

/** Recent occurrences of one issue; only fetched once `id` is set. */
export function useListOpsIssueOccurrences(id: Ref<string | null>) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsIssueOccurrences"][200], TanstackError>({
    queryKey: computed(() => [...ISSUES_KEY, "occurrences", id.value] as const),
    enabled: computed(() => id.value !== null),
    queryFn: () =>
      handleClientMethod(
        client.GET("/ops/issues/{id}/occurrences", { params: { path: { id: id.value! }, query: { limit: 10 } } }),
      ),
  });
}
