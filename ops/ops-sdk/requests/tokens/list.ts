import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { OPS_TOKENS_KEY } from "#internal/keys.ts";

/** Every ops token, revoked and exchanged ones included. */
export function useListOpsTokens() {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsTokens"][200], TanstackError>({
    queryKey: OPS_TOKENS_KEY,
    queryFn: () => handleClientMethod(client.GET("/admin/ops-tokens", {})),
  });
}
