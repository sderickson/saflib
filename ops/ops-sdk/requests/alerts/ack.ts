import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { ALERTS_KEY } from "#internal/keys.ts";

/** Acknowledge an alert; refreshes alerts and the digest. */
export function useAckOpsAlert() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["ackOpsAlert"][200], TanstackError, { id: string }>({
    mutationFn: ({ id }) =>
      handleClientMethod(client.POST("/ops/alerts/{id}/ack", { params: { path: { id } }, body: {} })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ALERTS_KEY });
      void queryClient.invalidateQueries({ queryKey: ["ops", "digest"] });
    },
  });
}
