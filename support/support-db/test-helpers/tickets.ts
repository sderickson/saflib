import type { DbKey } from "@saflib/drizzle";
import { createTicket, type CreateTicketParams } from "#queries/support-ticket/create-ticket.ts";

/** File a ticket for tests, with defaults for everything not given. */
export async function fileTestTicket(dbKey: DbKey, overrides: Partial<CreateTicketParams> = {}) {
  const { result, error } = await createTicket(dbKey, {
    userId: "user-1",
    subject: "Can't download my form",
    body: "The download button does nothing.",
    emailUpdates: true,
    context: { defaults: { route: { fullPath: "/forms" } }, product: {} },
    ...overrides,
  });
  if (error || !result) throw error ?? new Error("createTicket returned nothing");
  return result;
}
