import { supportDbManager } from "#instances.ts";
import { SupportDraftNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, eq } from "drizzle-orm";
import { supportTicketTable, type SupportTicketEntity, type SupportTicketStatus } from "#schemas/support-ticket.ts";
import { supportMessageTable, type SupportMessageEntity } from "#schemas/support-message.ts";
import { supportDraftTable, type SupportDraftEntity } from "#schemas/support-draft.ts";

/** A pending draft to send, as staff edited it. */
export interface SendDraftParams {
  ticketId: string;
  draftId: string;
  /** The reply as sent (staff may have edited the draft). */
  body: string;
  /** Kratos id of the site admin sending it. */
  staffUserId: string;
  /** The ticket's status afterwards; usually `waiting_on_user`. */
  status: SupportTicketStatus;
}

/** The sent message, the ticket afterwards, and the draft marked sent. */
export interface SendDraftData {
  ticket: SupportTicketEntity;
  message: SupportMessageEntity;
  draft: SupportDraftEntity;
}

/** Returned when the draft isn't a pending draft on that ticket. */
export type SendDraftError = SupportDraftNotFoundError;

/**
 * Send a pending draft as a staff reply, in one transaction: adds the message,
 * moves the ticket along like any staff reply, and marks the draft sent.
 */
export const sendDraft = queryWrapper(
  async (dbKey: DbKey, params: SendDraftParams): Promise<ReturnsError<SendDraftData, SendDraftError>> => {
    const db = supportDbManager.get(dbKey)!;
    const now = new Date();
    return db.transaction((tx) => {
      const pending = tx
        .select()
        .from(supportDraftTable)
        .where(
          and(
            eq(supportDraftTable.id, params.draftId),
            eq(supportDraftTable.ticket_id, params.ticketId),
            eq(supportDraftTable.status, "pending"),
          ),
        )
        .get();
      if (!pending) return { error: new SupportDraftNotFoundError() };
      const ticket = tx
        .update(supportTicketTable)
        .set({
          status: params.status,
          closed_by: params.status === "closed" ? "staff" : null,
          reminder_sent_at: null,
          updated_at: now,
          last_staff_message_at: now,
        })
        .where(eq(supportTicketTable.id, params.ticketId))
        .returning()
        .get()!;
      const message = tx
        .insert(supportMessageTable)
        .values({
          ticket_id: params.ticketId,
          author_kind: "staff",
          author_user_id: params.staffUserId,
          body: params.body,
          created_at: now,
        })
        .returning()
        .get();
      const draft = tx
        .update(supportDraftTable)
        .set({ status: "sent", body: params.body, sent_message_id: message.id, updated_at: now })
        .where(eq(supportDraftTable.id, params.draftId))
        .returning()
        .get()!;
      return { result: { ticket, message, draft } };
    });
  },
);
