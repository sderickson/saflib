import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Send a staff reply (from a draft when `draft_id` is set), then refresh. */
export function useReplySupportTicketAdmin() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["replySupportTicketAdmin"][201],
    TanstackError,
    { id: string } & SupportRequestBody["replySupportTicketAdmin"]
  >({
    mutationFn: ({ id, ...body }) =>
      handleClientMethod(client.POST("/admin/support/tickets/{id}/messages", { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminSupportKeys.all }),
  });
}
