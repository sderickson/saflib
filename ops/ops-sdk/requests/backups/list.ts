import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The app's backups (Status → Backups). Polls while one is running. */
export function useOpsBackups() {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsBackups"][200], TanstackError>({
    queryKey: ["ops", "backups"],
    queryFn: () => handleClientMethod(client.GET("/ops/backups", { params: { query: { days: 62 } } })),
    refetchInterval: (q) => (q.state.data?.backups.some((b) => b.status === "running") ? 3000 : false),
  });
}
