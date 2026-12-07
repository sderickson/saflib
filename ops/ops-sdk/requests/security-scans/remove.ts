import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateSecurityScans } from "#internal/keys.ts";

/** Forget a retired scan: its reports and acknowledgements. */
export function useRemoveOpsSecurityScan() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    OpsResponseBody["removeOpsSecurityScan"][200],
    TanstackError,
    { kind: OpsRequestBody["ackOpsSecurityScanFindings"]["kind"]; target: string }
  >({
    mutationFn: (query) => handleClientMethod(client.DELETE("/ops/security-scans", { params: { query } })),
    onSuccess: () => invalidateSecurityScans(queryClient),
  });
}
