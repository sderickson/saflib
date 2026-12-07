import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** "Back up now". */
export function useRunOpsBackups() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["runOpsBackups"][202], TanstackError, void>({
    mutationFn: () => handleClientMethod(client.POST("/ops/backups/run", {})),
    onSuccess: () => {
      // The backups appear as "running" within a moment; then polling takes over.
      setTimeout(() => void queryClient.invalidateQueries({ queryKey: ["ops", "backups"] }), 500);
    },
  });
}
