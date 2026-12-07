import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The digest: health, deploys, issues, alerts, metrics since `since` (default 24h). */
export function useOpsDigest(since?: Ref<string | undefined>) {
  const client = getClient();
  return useQuery<OpsResponseBody["getOpsDigest"][200], TanstackError>({
    // Shared by the Overview, the top bar and sidebar badges: one request a
    // minute however many of them are on screen.
    staleTime: 60_000,
    refetchInterval: 60_000,
    queryKey: computed(() => ["ops", "digest", since?.value ?? null] as const),
    queryFn: () =>
      handleClientMethod(
        client.GET("/ops/digest", { params: { query: since?.value ? { since: since.value } : {} } }),
      ),
  });
}
