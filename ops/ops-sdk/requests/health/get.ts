import { useQuery } from "@tanstack/vue-query";
import { type Ref } from "vue";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Every health check's latest result (runs them). */
export function useOpsHealth(enabled?: Ref<boolean>) {
  const client = getClient();
  return useQuery<OpsResponseBody["getOpsHealth"][200], TanstackError>({
    queryKey: ["ops", "health"],
    enabled: enabled ?? true,
    staleTime: 30_000,
    queryFn: () => handleClientMethod(client.GET("/ops/health")),
  });
}
