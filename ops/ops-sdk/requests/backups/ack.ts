import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Acknowledge a failed or suspicious backup as expected. */
export function useAckOpsBackup() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["ackOpsBackup"][200], TanstackError, { id: string; note?: string }>({
    mutationFn: ({ id, note }) =>
      handleClientMethod(client.POST("/ops/backups/{id}/ack", { params: { path: { id } }, body: note ? { note } : {} })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["ops", "backups"] });
      // The Overview's Backups row and the sidebar badges.
      void queryClient.invalidateQueries({ queryKey: ["ops", "digest"] });
    },
  });
}
