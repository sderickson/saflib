import { useRoute } from "vue-router";
import { useGetSupportTicketAdmin } from "@saflib/support-sdk/requests/admin-support/get";

/** The queries AdminSupportTicketPage needs before it renders: the ticket (from the route's `id`) and everything on it. */
export function useAdminSupportTicketLoader() {
  const route = useRoute();
  return { ticketQuery: useGetSupportTicketAdmin(() => String(route.params.id)) };
}
