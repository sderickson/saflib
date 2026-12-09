import { computed, type ComputedRef } from "vue";
import { useListSupportTickets } from "@saflib/support-sdk/requests/support/list-tickets";

/**
 * How many of the signed-in user's tickets have a staff reply they haven't
 * opened, for a badge on the app's Support nav item. Zero until the list
 * loads; refreshes when they open a ticket or reply.
 */
export function useUnreadSupportCount(): ComputedRef<number> {
  const query = useListSupportTickets();
  return computed(() => query.data.value?.tickets.filter((t) => t.unread).length ?? 0);
}
