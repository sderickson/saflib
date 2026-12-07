import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The self-test probes and why any can't run here. */
export function useOpsDiagnostics() {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsDiagnostics"][200], TanstackError>({
    queryKey: ["ops", "diagnostics"],
    queryFn: () => handleClientMethod(client.GET("/ops/diagnostics", {})),
  });
}
