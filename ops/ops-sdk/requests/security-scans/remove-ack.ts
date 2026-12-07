import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateSecurityScans } from "#internal/keys.ts";

/** Withdraw a security scan acknowledgement. */
export function useRemoveOpsSecurityScanAck() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["removeOpsSecurityScanAck"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) =>
      handleClientMethod(client.DELETE("/ops/security-scans/acks/{id}", { params: { path: { id } } })),
    onSuccess: () => invalidateSecurityScans(queryClient),
  });
}
