import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { OPS_TOKENS_KEY } from "#internal/keys.ts";

/** Mint an ops token (the response carries its secret, shown once), then refresh the list. */
export function useCreateOpsToken() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    OpsResponseBody["createOpsToken"][201],
    TanstackError,
    OpsRequestBody["createOpsToken"]
  >({
    mutationFn: (body) => handleClientMethod(client.POST("/admin/ops-tokens", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: OPS_TOKENS_KEY }),
  });
}
