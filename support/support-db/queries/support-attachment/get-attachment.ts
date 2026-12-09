import { supportDbManager } from "#instances.ts";
import { SupportAttachmentNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, eq } from "drizzle-orm";
import { supportAttachmentTable, type SupportAttachmentEntity } from "#schemas/support-attachment.ts";

/** Returned when the ticket has no attachment with the id. */
export type GetAttachmentError = SupportAttachmentNotFoundError;

/** One attachment with its bytes, only if it's on the given ticket. */
export const getAttachment = queryWrapper(
  async (dbKey: DbKey, ticketId: string, attachmentId: string): Promise<ReturnsError<SupportAttachmentEntity, GetAttachmentError>> => {
    const db = supportDbManager.get(dbKey)!;
    const row = db
      .select()
      .from(supportAttachmentTable)
      .where(and(eq(supportAttachmentTable.id, attachmentId), eq(supportAttachmentTable.ticket_id, ticketId)))
      .get();
    if (!row) return { error: new SupportAttachmentNotFoundError() };
    return { result: row };
  },
);
