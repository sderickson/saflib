import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** One scan's past reports, newest first; fetched once `scan` is set. */
export function useOpsSecurityScanHistory(scan: Ref<{ kind: string; target: string } | null>) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsSecurityScanHistory"][200], TanstackError>({
    queryKey: computed(() => ["ops", "security-scans", "history", scan.value?.kind, scan.value?.target]),
    queryFn: () => {
      const { kind, target } = scan.value!;
      return handleClientMethod(
        client.GET("/ops/security-scans/history", {
          params: { query: { kind: kind as "trivy", target, limit: 20 } },
        }),
      );
    },
    enabled: computed(() => scan.value !== null),
  });
}
