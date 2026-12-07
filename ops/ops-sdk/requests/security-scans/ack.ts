import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateSecurityScans } from "#internal/keys.ts";

/** Accept findings with these rules on one scan until a revisit date. */
export function useAckOpsSecurityScanFindings() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    OpsResponseBody["ackOpsSecurityScanFindings"][200],
    TanstackError,
    OpsRequestBody["ackOpsSecurityScanFindings"]
  >({
    mutationFn: (body) => handleClientMethod(client.POST("/ops/security-scans/acks", { body })),
    onSuccess: () => invalidateSecurityScans(queryClient),
  });
}
