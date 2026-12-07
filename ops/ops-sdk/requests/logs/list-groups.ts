import { useInfiniteQuery, type InfiniteData } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { LIVE_POLL_MS, logQuery, type AdminLogFilters } from "#internal/logs.ts";

/** Log lines grouped by request, job, cron tick or process, newest first. */
export function useListLogGroups(filters: Ref<AdminLogFilters>, live?: Ref<boolean>) {
  const client = getClient();
  type Page = OpsResponseBody["listOpsLogGroups"][200];
  return useInfiniteQuery<Page, TanstackError, InfiniteData<Page, string | undefined>, readonly unknown[], string | undefined>({
    queryKey: computed(() => ["ops", "log-groups", { ...filters.value }] as const),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => {
      const { request_id: _r, ...f } = filters.value;
      return handleClientMethod(
        client.GET("/ops/logs/groups", {
          params: { query: { limit: 50, ...logQuery(f), ...(pageParam ? { cursor: pageParam } : {}) } },
        }),
      );
    },
    getNextPageParam: (last) => last.next_cursor ?? undefined,
    refetchInterval: computed(() => (live?.value ? LIVE_POLL_MS : false)),
  });
}
