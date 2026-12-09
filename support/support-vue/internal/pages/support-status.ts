/** Chip color for a ticket status: open waits on staff, waiting_on_user has a reply to read. */
export function statusColor(status: "open" | "waiting_on_user" | "closed"): string | undefined {
  if (status === "waiting_on_user") return "primary";
  if (status === "open") return "warning";
  return undefined;
}
