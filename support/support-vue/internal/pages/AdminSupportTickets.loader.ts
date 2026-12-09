import { useListSupportTicketsAdmin } from "@saflib/support-sdk/requests/admin-support/list";

/** The inbox's first view: open tickets, anyone's. The page refetches as filters change. */
export const defaultAdminSupportFilter = { status: ["open" as const], assignee: undefined };

/** The queries AdminSupportTicketsPage needs before it renders. */
export function useAdminSupportTicketsLoader() {
  return { ticketsQuery: useListSupportTicketsAdmin(defaultAdminSupportFilter) };
}
