import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import { supportTicketTable } from "./support-ticket.ts";
import { supportMessageTable } from "./support-message.ts";

/** `pending` until staff send it (as edited) or discard it. */
export const supportDraftStatuses = ["pending", "sent", "discarded"] as const;

/** Where a draft is; see {@link supportDraftStatuses}. */
export type SupportDraftStatus = (typeof supportDraftStatuses)[number];

/**
 * A reply drafted for staff to review, usually by an agent through the ops
 * API. Staff edit it and send it as a message, or discard it; the user never
 * sees a draft.
 */
export interface SupportDraftEntity {
  id: string;
  ticket_id: string;
  body: string;
  /** What the drafter found or wants staff to check; staff only. */
  notes: string | null;
  /** `user:<id>` (a site admin) or `ops_token:<id>` (an agent). */
  author: string;
  /** The ops token's name when it was written, so it reads right after the token is revoked. */
  author_label: string | null;
  status: SupportDraftStatus;
  /** The message it became, once sent. */
  sent_message_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export const supportDraftTable = sqliteTable(
  "support_draft",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    ticket_id: text("ticket_id")
      .notNull()
      .references(() => supportTicketTable.id),
    body: text("body").notNull(),
    notes: text("notes"),
    author: text("author").notNull(),
    author_label: text("author_label"),
    status: text("status", { enum: supportDraftStatuses }).notNull(),
    sent_message_id: text("sent_message_id").references(() => supportMessageTable.id),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updated_at: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("support_draft_ticket_idx").on(t.ticket_id, t.status)],
);

export type SupportDraftEntityTest = Expect<
  Equal<SupportDraftEntity, typeof supportDraftTable.$inferSelect>
>;
