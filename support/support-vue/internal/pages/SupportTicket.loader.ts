import { useRoute } from "vue-router";
import { useGetSupportTicket } from "@saflib/support-sdk/requests/support/get-ticket";

/** The queries SupportTicketPage needs before it renders: the ticket (from the route's `id`) with its thread. */
export function useSupportTicketLoader() {
  const route = useRoute();
  return { ticketQuery: useGetSupportTicket(() => String(route.params.id)) };
}
