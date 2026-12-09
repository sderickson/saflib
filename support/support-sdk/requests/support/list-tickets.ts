import { useQuery } from "@tanstack/vue-query";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** The signed-in user's tickets, most recently updated first. */
export function useListSupportTickets() {
  const client = getClient();
  return useQuery<SupportResponseBody["listSupportTickets"][200], TanstackError>({
    queryKey: supportKeys.all,
    queryFn: () => handleClientMethod(client.GET("/support/tickets", {})),
  });
}
