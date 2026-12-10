import { supportDbManager } from "#instances.ts";
import { SupportTicketNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { eq } from "drizzle-orm";
import { supportTicketTable } from "#schemas/support-ticket.ts";
import { supportDraftTable, type SupportDraftEntity } from "#schemas/support-draft.ts";

/** A reply drafted for staff to review. */
export interface CreateDraftParams {
  ticketId: string;
  body: string;
  /** What the drafter found or wants staff to check. */
  notes: string | null;
  /** `user:<id>` (a site admin) or `ops_token:<id>` (an agent). */
  author: string;
  /** The ops token's name, for drafts an agent writes; null for admins. */
  authorLabel: string | null;
}

/** Returned when no ticket has the id. */
export type CreateDraftError = SupportTicketNotFoundError;

/** Add a pending draft reply to a ticket. The user doesn't see it. */
export const createDraft = queryWrapper(
  async (dbKey: DbKey, params: CreateDraftParams): Promise<ReturnsError<SupportDraftEntity, CreateDraftError>> => {
    const db = supportDbManager.get(dbKey)!;
    return db.transaction((tx) => {
      const ticket = tx.select({ id: supportTicketTable.id }).from(supportTicketTable).where(eq(supportTicketTable.id, params.ticketId)).get();
      if (!ticket) return { error: new SupportTicketNotFoundError() };
      const now = new Date();
      const draft = tx
        .insert(supportDraftTable)
        .values({
          ticket_id: params.ticketId,
          body: params.body,
          notes: params.notes,
          author: params.author,
          author_label: params.authorLabel,
          status: "pending",
          created_at: now,
          updated_at: now,
        })
        .returning()
        .get();
      return { result: draft };
    });
  },
);
