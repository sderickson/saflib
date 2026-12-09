import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient, supportKeys } from "#internal/client.ts";

/**
 * One of the user's tickets with its thread and the context it was filed
 * with. Fetching it marks it read, so the list (and unread count) refetches.
 */
export function useGetSupportTicket(id: MaybeRefOrGetter<string>) {
  const client = getClient();
  const queryClient = useQueryClient();
  return useQuery<SupportResponseBody["getSupportTicket"][200], TanstackError>({
    queryKey: computed(() => supportKeys.ticket(toValue(id))),
    queryFn: async () => {
      const result = await handleClientMethod(client.GET("/support/tickets/{id}", { params: { path: { id: toValue(id) } } }));
      void queryClient.invalidateQueries({ queryKey: supportKeys.all, exact: true });
      return result;
    },
  });
}
