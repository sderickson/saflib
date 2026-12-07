import { useInfiniteQuery, useQuery, type InfiniteData } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { LIVE_POLL_MS, logQuery, type AdminLogFilters } from "#internal/logs.ts";

/** The log filters these hooks take (also the groups list's). */
export type { AdminLogFilters } from "#internal/logs.ts";

/** Persisted logs, newest first, a page at a time (`fetchNextPage`). */
export function useListAdminLogs(filters: Ref<AdminLogFilters>, live?: Ref<boolean>) {
  const client = getClient();
  type Page = OpsResponseBody["listOpsLogs"][200];
  return useInfiniteQuery<Page, TanstackError, InfiniteData<Page, string | undefined>, readonly unknown[], string | undefined>({
    queryKey: computed(() => ["ops", "logs", { ...filters.value }] as const),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      handleClientMethod(
        client.GET("/ops/logs", {
          params: {
            query: { limit: 100, ...logQuery(filters.value), ...(pageParam ? { cursor: pageParam } : {}) },
          },
        }),
      ),
    getNextPageParam: (last) => last.next_cursor ?? undefined,
    refetchInterval: computed(() => (live?.value ? LIVE_POLL_MS : false)),
  });
}

/** Every line of one group (oldest first), for an expanded row. */
export function useLogGroupLines(contextId: Ref<string | null>, live?: Ref<boolean>) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsLogs"][200]["logs"], TanstackError>({
    queryKey: computed(() => ["ops", "logs", "group", contextId.value] as const),
    enabled: computed(() => !!contextId.value),
    queryFn: async () => {
      const page = await handleClientMethod(
        client.GET("/ops/logs", {
          params: { query: { context_id: contextId.value!, level: "http", limit: 500 } },
        }),
      );
      return [...page.logs].reverse();
    },
    refetchInterval: computed(() => (live?.value ? LIVE_POLL_MS : false)),
  });
}
