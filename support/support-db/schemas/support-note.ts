import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import { supportTicketTable } from "./support-ticket.ts";

/**
 * A staff-only note on a ticket: what someone found, decided or wants a
 * colleague to know. Site admins write them in admin; agents post them
 * through the ops API. Never shown to the user.
 */
export interface SupportNoteEntity {
  id: string;
  ticket_id: string;
  body: string;
  /** `user:<id>` (a site admin) or `ops_token:<id>` (an agent). */
  author: string;
  /** The ops token's name when it was written, so it reads right after the token is revoked. */
  author_label: string | null;
  created_at: Date;
}

export const supportNoteTable = sqliteTable(
  "support_note",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    ticket_id: text("ticket_id")
      .notNull()
      .references(() => supportTicketTable.id),
    body: text("body").notNull(),
    author: text("author").notNull(),
    author_label: text("author_label"),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("support_note_ticket_idx").on(t.ticket_id, t.created_at)],
);

export type SupportNoteEntityTest = Expect<
  Equal<SupportNoteEntity, typeof supportNoteTable.$inferSelect>
>;
