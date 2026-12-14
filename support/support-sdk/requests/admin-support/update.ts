import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Change a ticket's status, assignee, work status or verifier, then refresh the inbox and the ticket. */
export function useUpdateSupportTicketAdmin() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["updateSupportTicketAdmin"][200],
    TanstackError,
    { id: string } & SupportRequestBody["updateSupportTicketAdmin"]
  >({
    mutationFn: ({ id, ...body }) =>
      handleClientMethod(client.PATCH("/admin/support/tickets/{id}", { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminSupportKeys.all }),
  });
}
