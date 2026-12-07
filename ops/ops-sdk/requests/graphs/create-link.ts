import { useQuery } from "@tanstack/vue-query";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** A signed graph link (PNG URL usable in <img>), minted once per query/range. */
export function useOpsGraphLink(body: OpsRequestBody["createOpsGraphLink"]) {
  const client = getClient();
  return useQuery<OpsResponseBody["createOpsGraphLink"][200], TanstackError>({
    queryKey: ["ops", "graph-link", body],
    staleTime: 5 * 60_000,
    queryFn: () => handleClientMethod(client.POST("/ops/metrics/graph-links", { body })),
  });
}
