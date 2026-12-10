import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportContextTable, type SupportContextEntity } from "#schemas/support-context.ts";

/** Returned when no ticket has the id. */
export type GetContextError = SupportTicketNotFoundError;

/** The context a ticket was filed with. */
export const getContext = queryWrapper(
  async (dbKey: DbKey, ticketId: string): Promise<ReturnsError<SupportContextEntity, GetContextError>> => {
    const db = supportDbManager.get(dbKey)!;
    const context = db.select().from(supportContextTable).where(eq(supportContextTable.ticket_id, ticketId)).get();
    if (!context) return { error: new SupportTicketNotFoundError() };
    return { result: context };
  },
);
