import { sqliteTable, text, integer, blob, index } from "drizzle-orm/sqlite-core";
import type { Expect, Equal } from "@saflib/drizzle";
import { generateShortId } from "@saflib/drizzle";
import { supportTicketTable } from "./support-ticket.ts";
import { supportMessageTable } from "./support-message.ts";

/**
 * A file attached to a message (a screenshot, a PDF). The bytes live in the
 * support database itself, so they're backed up with the ticket and need no
 * other storage; sizes are capped where they're uploaded.
 */
export interface SupportAttachmentEntity {
  id: string;
  ticket_id: string;
  message_id: string;
  /** As the user named it; shown, never used as a path. */
  filename: string;
  /** Checked against the bytes on upload (image or PDF). */
  content_type: string;
  size: number;
  data: Buffer;
  created_at: Date;
  /**
   * When a site admin let agents download it through the ops API; null means
   * agents see only its name, type and size. Screenshots can show anything,
   * so access is per file.
   */
  agent_access_approved_at: Date | null;
  /** Kratos identity id of the admin who approved it. */
  agent_access_approved_by: string | null;
}

/** An attachment without its bytes, as lists return it. */
export type SupportAttachmentInfo = Omit<SupportAttachmentEntity, "data">;

export const supportAttachmentTable = sqliteTable(
  "support_attachment",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => generateShortId()),
    ticket_id: text("ticket_id")
      .notNull()
      .references(() => supportTicketTable.id),
    message_id: text("message_id")
      .notNull()
      .references(() => supportMessageTable.id),
    filename: text("filename").notNull(),
    content_type: text("content_type").notNull(),
    size: integer("size").notNull(),
    data: blob("data", { mode: "buffer" }).notNull(),
    created_at: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    agent_access_approved_at: integer("agent_access_approved_at", {
      mode: "timestamp_ms",
    }),
    agent_access_approved_by: text("agent_access_approved_by"),
  },
  (t) => [index("support_attachment_ticket_idx").on(t.ticket_id, t.message_id)],
);

export type SupportAttachmentEntityTest = Expect<
  Equal<SupportAttachmentEntity, typeof supportAttachmentTable.$inferSelect>
>;
