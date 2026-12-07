import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { OPS_TOKENS_KEY } from "#internal/keys.ts";

/** Revoke an ops token, then refresh the list. */
export function useRevokeOpsToken() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["revokeOpsToken"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) =>
      handleClientMethod(
        client.POST("/admin/ops-tokens/{id}/revoke", { params: { path: { id } }, body: {} }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: OPS_TOKENS_KEY }),
  });
}
