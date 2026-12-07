import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { ISSUES_KEY } from "#internal/keys.ts";

export type IssueStatusFilter = "open" | "regressed" | "resolved" | "ignored";

/** Issues with the given statuses, most recently seen first. */
export function useListOpsIssues(statuses: Readonly<Ref<IssueStatusFilter[]>>) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsIssues"][200], TanstackError>({
    queryKey: computed(() => [...ISSUES_KEY, "list", [...statuses.value]] as const),
    queryFn: () =>
      handleClientMethod(
        client.GET("/ops/issues", { params: { query: { status: statuses.value, sort: "last_seen", limit: 100 } } }),
      ),
  });
}
