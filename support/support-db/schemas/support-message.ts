import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import { supportTicketTable } from "./support-ticket.ts";

/** Who wrote a message the user sees: the user, or staff replying. */
export const supportMessageAuthorKinds = ["user", "staff"] as const;

/** Who wrote a message; see {@link supportMessageAuthorKinds}. */
export type SupportMessageAuthorKind = (typeof supportMessageAuthorKinds)[number];

/**
 * A message in a ticket's thread, visible to the user. Plain text, shown as
 * text. Messages aren't edited or deleted.
 */
export interface SupportMessageEntity {
  id: string;
  ticket_id: string;
  author_kind: SupportMessageAuthorKind;
  /** Kratos identity id of the user or the staff member who sent it. */
  author_user_id: string;
  body: string;
  created_at: Date;
}

export const supportMessageTable = sqliteTable(
  "support_message",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    ticket_id: text("ticket_id")
      .notNull()
      .references(() => supportTicketTable.id),
    author_kind: text("author_kind", { enum: supportMessageAuthorKinds }).notNull(),
    author_user_id: text("author_user_id").notNull(),
    body: text("body").notNull(),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("support_message_ticket_idx").on(t.ticket_id, t.created_at)],
);

export type SupportMessageEntityTest = Expect<
  Equal<SupportMessageEntity, typeof supportMessageTable.$inferSelect>
>;
