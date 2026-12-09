import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import {
  supportTicketTable,
  type SupportTicketEntity,
  type SupportTicketStatus,
} from "#schemas/support-ticket.ts";
import {
  supportMessageTable,
  type SupportMessageAuthorKind,
  type SupportMessageEntity,
} from "#schemas/support-message.ts";

/** A message to add, and the status the ticket moves to with it. */
export interface AddMessageParams {
  ticketId: string;
  authorKind: SupportMessageAuthorKind;
  /** Kratos identity id of the user or staff member. */
  authorUserId: string;
  body: string;
  /**
   * The ticket's status afterwards. A user reply is `open`; a staff reply is
   * usually `waiting_on_user`. `closed` records the author kind as `closed_by`.
   */
  status: SupportTicketStatus;
}

/** The new message and the ticket as it is afterwards. */
export interface AddMessageData {
  ticket: SupportTicketEntity;
  message: SupportMessageEntity;
}

/** Returned when no ticket has the id. */
export type AddMessageError = SupportTicketNotFoundError;

/**
 * Add a message to a ticket's thread and move the ticket along, in one
 * transaction: sets the status (and `closed_by`), the author's last-message
 * time, and clears `reminder_sent_at` so the auto-close clock restarts.
 */
export const addMessage = queryWrapper(
  async (dbKey: DbKey, params: AddMessageParams): Promise<ReturnsError<AddMessageData, AddMessageError>> => {
    const db = supportDbManager.get(dbKey)!;
    const now = new Date();
    return db.transaction((tx) => {
      const ticket = tx
        .update(supportTicketTable)
        .set({
          status: params.status,
          closed_by: params.status === "closed" ? (params.authorKind === "user" ? "user" : "staff") : null,
          reminder_sent_at: null,
          updated_at: now,
          ...(params.authorKind === "user" ? { last_user_message_at: now } : { last_staff_message_at: now }),
        })
        .where(eq(supportTicketTable.id, params.ticketId))
        .returning()
        .get();
      if (!ticket) return { error: new SupportTicketNotFoundError() };
      const message = tx
        .insert(supportMessageTable)
        .values({
          ticket_id: ticket.id,
          author_kind: params.authorKind,
          author_user_id: params.authorUserId,
          body: params.body,
          created_at: now,
        })
        .returning()
        .get();
      return { result: { ticket, message } };
    });
  },
);
