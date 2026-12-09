import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** Reply to one of the user's tickets (reopening it if closed), then refresh it and the list. */
export function useReplySupportTicket() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["replySupportTicket"][201],
    TanstackError,
    { id: string } & SupportRequestBody["replySupportTicket"]
  >({
    mutationFn: ({ id, ...body }) =>
      handleClientMethod(client.POST("/support/tickets/{id}/messages", { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supportKeys.all }),
  });
}
