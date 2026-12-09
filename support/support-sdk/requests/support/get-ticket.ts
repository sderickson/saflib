import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/** One of the user's tickets with its thread and the context it was filed with. */
export function useGetSupportTicket(id: MaybeRefOrGetter<string>) {
  const client = getClient();
  return useQuery<SupportResponseBody["getSupportTicket"][200], TanstackError>({
    queryKey: computed(() => supportKeys.ticket(toValue(id))),
    queryFn: () =>
      handleClientMethod(client.GET("/support/tickets/{id}", { params: { path: { id: toValue(id) } } })),
  });
}
