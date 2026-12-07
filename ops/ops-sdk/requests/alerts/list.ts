import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { ALERTS_KEY } from "#internal/keys.ts";

/** Firing alerts, or everything active since `since` when `all` is set. */
export function useListOpsAlerts(view: Readonly<Ref<{ all: boolean; since?: string }>>) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsAlerts"][200], TanstackError>({
    queryKey: computed(() => [...ALERTS_KEY, { ...view.value }] as const),
    queryFn: () =>
      handleClientMethod(
        client.GET("/ops/alerts", {
          params: {
            query: view.value.all
              ? { status: "all", ...(view.value.since ? { since: view.value.since } : {}), limit: 200 }
              : { status: "firing", limit: 200 },
          },
        }),
      ),
  });
}
