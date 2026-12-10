import { useListSupportTickets } from "@saflib/support-sdk/requests/support/list-tickets";

/** The queries SupportTicketsPage needs before it renders: the user's tickets. */
export function useSupportTicketsLoader() {
  return { ticketsQuery: useListSupportTickets() };
}
