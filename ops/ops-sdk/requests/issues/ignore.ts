import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateIssues } from "#internal/keys.ts";

/** Ignore an issue, until a date or for good; refreshes issues and the digest. */
export function useIgnoreOpsIssue() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["ignoreOpsIssue"][200], TanstackError, { id: string; note?: string; until?: string }>({
    mutationFn: ({ id, note, until }) =>
      handleClientMethod(
        client.POST("/ops/issues/{id}/ignore", { params: { path: { id } }, body: { ...(note ? { note } : {}), ...(until ? { until } : {}) } }),
      ),
    onSuccess: () => invalidateIssues(queryClient),
  });
}
