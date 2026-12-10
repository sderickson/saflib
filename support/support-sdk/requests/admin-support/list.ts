import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import type { SupportResponseBody } from "@saflib/support-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { adminSupportKeys, getClient } from "#internal/client.ts";

/** Which tickets the inbox shows: statuses (all when empty) and an assignee id or `unassigned`. */
export interface AdminSupportTicketFilter {
  status?: ("open" | "waiting_on_user" | "closed")[];
  assignee?: string;
}

/** Tickets for staff, filtered; `open` first. */
export function useListSupportTicketsAdmin(filter: MaybeRefOrGetter<AdminSupportTicketFilter> = {}) {
  const client = getClient();
  return useQuery<SupportResponseBody["listSupportTicketsAdmin"][200], TanstackError>({
    queryKey: computed(() => adminSupportKeys.list(toValue(filter))),
    queryFn: () => {
      const { status, assignee } = toValue(filter);
      return handleClientMethod(
        client.GET("/admin/support/tickets", {
          params: { query: { ...(status?.length ? { status } : {}), ...(assignee ? { assignee } : {}) } },
        }),
      );
    },
  });
}
