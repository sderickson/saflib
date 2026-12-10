import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** Close or reopen one of the user's tickets, or toggle its email updates; then refresh it and the list. */
export function useUpdateSupportTicket() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["updateSupportTicket"][200],
    TanstackError,
    { id: string } & SupportRequestBody["updateSupportTicket"]
  >({
    mutationFn: ({ id, ...body }) =>
      handleClientMethod(client.PATCH("/support/tickets/{id}", { params: { path: { id } }, body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supportKeys.all }),
  });
}
