import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { SupportRequestBody, SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** File a ticket (what the support dialog submits), then refresh the user's ticket list. */
export function useCreateSupportTicket() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<
    SupportResponseBody["createSupportTicket"][201],
    TanstackError,
    SupportRequestBody["createSupportTicket"]
  >({
    mutationFn: (body) => handleClientMethod(client.POST("/support/tickets", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: supportKeys.all }),
  });
}
