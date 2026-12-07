import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";
import { invalidateIssues } from "#internal/keys.ts";

/** Reopen a resolved or ignored issue; refreshes issues and the digest. */
export function useReopenOpsIssue() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["reopenOpsIssue"][200], TanstackError, { id: string; note?: string }>({
    mutationFn: ({ id, note }) =>
      handleClientMethod(client.POST("/ops/issues/{id}/reopen", { params: { path: { id } }, body: note ? { note } : {} })),
    onSuccess: () => invalidateIssues(queryClient),
  });
}
