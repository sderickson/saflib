import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Discard a pending draft, then refresh. */
export function useDiscardSupportDraftAdmin() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["discardSupportDraftAdmin"][200],
    TanstackError,
    { id: string; draftId: string }
  >({
    mutationFn: ({ id, draftId }) =>
      handleClientMethod(client.POST("/admin/support/tickets/{id}/drafts/{draftId}/discard", { params: { path: { id, draftId } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminSupportKeys.all }),
  });
}
