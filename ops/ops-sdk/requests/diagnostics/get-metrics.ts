import { useQuery } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** This process's /metrics, summarized; `raw` adds the text exposition. */
export function useOpsDiagnosticMetrics(raw: Ref<boolean>) {
  const client = getClient();
  return useQuery<OpsResponseBody["getOpsDiagnosticMetrics"][200], TanstackError>({
    queryKey: computed(() => ["ops", "diagnostics", "metrics", raw.value] as const),
    queryFn: () =>
      handleClientMethod(
        client.GET("/ops/diagnostics/metrics", { params: { query: raw.value ? { raw: "1" } : {} } }),
      ),
  });
}
