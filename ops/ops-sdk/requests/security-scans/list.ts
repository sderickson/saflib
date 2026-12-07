import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The latest report of each security scan (kind and target), with staleness. */
export function useOpsSecurityScans() {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsSecurityScans"][200], TanstackError>({
    queryKey: ["ops", "security-scans"],
    queryFn: () => handleClientMethod(client.GET("/ops/security-scans", {})),
  });
}
