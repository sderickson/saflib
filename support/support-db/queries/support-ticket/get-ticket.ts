import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportTicketTable, type SupportTicketEntity } from "#schemas/support-ticket.ts";

/** Returned when no ticket has the id. */
export type GetTicketError = SupportTicketNotFoundError;

/** Get a ticket by id. Callers check ownership; this doesn't. */
export const getTicket = queryWrapper(
  async (dbKey: DbKey, id: string): Promise<ReturnsError<SupportTicketEntity, GetTicketError>> => {
    const db = supportDbManager.get(dbKey)!;
    const ticket = db.select().from(supportTicketTable).where(eq(supportTicketTable.id, id)).get();
    if (!ticket) return { error: new SupportTicketNotFoundError() };
    return { result: ticket };
  },
);
