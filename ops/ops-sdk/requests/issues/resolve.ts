import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateIssues } from "#internal/keys.ts";

/** Resolve an issue; refreshes issues and the digest. */
export function useResolveOpsIssue() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["resolveOpsIssue"][200], TanstackError, { id: string; note?: string }>({
    mutationFn: ({ id, note }) =>
      handleClientMethod(client.POST("/ops/issues/{id}/resolve", { params: { path: { id } }, body: note ? { note } : {} })),
    onSuccess: () => invalidateIssues(queryClient),
  });
}
