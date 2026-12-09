import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** A ticket for staff: thread, staff notes, drafts and context. */
export function useGetSupportTicketAdmin(id: MaybeRefOrGetter<string>) {
  const client = getClient();
  return useQuery<SupportResponseBody["getSupportTicketAdmin"][200], TanstackError>({
    queryKey: computed(() => adminSupportKeys.ticket(toValue(id))),
    queryFn: () =>
      handleClientMethod(client.GET("/admin/support/tickets/{id}", { params: { path: { id: toValue(id) } } })),
  });
}
