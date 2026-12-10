import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportTicketTable } from "#schemas/support-ticket.ts";
import { supportNoteTable, type SupportNoteEntity } from "#schemas/support-note.ts";

/** A staff-only note to add to a ticket. */
export interface AddNoteParams {
  ticketId: string;
  body: string;
  /** `user:<id>` (a site admin) or `ops_token:<id>` (an agent). */
  author: string;
  /** The ops token's name, for notes an agent posts; null for admins. */
  authorLabel: string | null;
}

/** Returned when no ticket has the id. */
export type AddNoteError = SupportTicketNotFoundError;

/** Add a staff-only note to a ticket. Doesn't change the ticket's status. */
export const addNote = queryWrapper(
  async (dbKey: DbKey, params: AddNoteParams): Promise<ReturnsError<SupportNoteEntity, AddNoteError>> => {
    const db = supportDbManager.get(dbKey)!;
    return db.transaction((tx) => {
      const ticket = tx.select({ id: supportTicketTable.id }).from(supportTicketTable).where(eq(supportTicketTable.id, params.ticketId)).get();
      if (!ticket) return { error: new SupportTicketNotFoundError() };
      const note = tx
        .insert(supportNoteTable)
        .values({
          ticket_id: params.ticketId,
          body: params.body,
          author: params.author,
          author_label: params.authorLabel,
          created_at: new Date(),
        })
        .returning()
        .get();
      return { result: note };
    });
  },
);
