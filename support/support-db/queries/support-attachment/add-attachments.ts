import { supportDbManager } from "#instances.ts";
import { SupportAttachmentLimitError, SupportMessageNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, count, eq } from "drizzle-orm";
import { supportMessageTable } from "#schemas/support-message.ts";
import { supportAttachmentTable, type SupportAttachmentInfo } from "#schemas/support-attachment.ts";

/** At most this many files on one message. */
const MAX_ATTACHMENTS_PER_MESSAGE = 5;

/** Files to attach to one message on a ticket. */
export interface AddAttachmentsParams {
  ticketId: string;
  messageId: string;
  files: { filename: string; contentType: string; data: Buffer }[];
}

/** No such message on that ticket, or the message would pass the per-message cap. */
export type AddAttachmentsError = SupportMessageNotFoundError | SupportAttachmentLimitError;

/**
 * Attach files to a message on a ticket, all or none. Callers check who may
 * attach (the message's author) and the files' types and sizes.
 */
export const addAttachments = queryWrapper(
  async (dbKey: DbKey, params: AddAttachmentsParams): Promise<ReturnsError<SupportAttachmentInfo[], AddAttachmentsError>> => {
    const db = supportDbManager.get(dbKey)!;
    return db.transaction((tx) => {
      const message = tx
        .select({ id: supportMessageTable.id })
        .from(supportMessageTable)
        .where(and(eq(supportMessageTable.id, params.messageId), eq(supportMessageTable.ticket_id, params.ticketId)))
        .get();
      if (!message) return { error: new SupportMessageNotFoundError() };
      const existing = tx
        .select({ n: count() })
        .from(supportAttachmentTable)
        .where(eq(supportAttachmentTable.message_id, params.messageId))
        .get()!.n;
      if (existing + params.files.length > MAX_ATTACHMENTS_PER_MESSAGE) return { error: new SupportAttachmentLimitError() };
      const now = new Date();
      const added: SupportAttachmentInfo[] = [];
      for (const file of params.files) {
        const row = tx
          .insert(supportAttachmentTable)
          .values({
            ticket_id: params.ticketId,
            message_id: params.messageId,
            filename: file.filename,
            content_type: file.contentType,
            size: file.data.length,
            data: file.data,
            created_at: now,
          })
          .returning({
            id: supportAttachmentTable.id,
            ticket_id: supportAttachmentTable.ticket_id,
            message_id: supportAttachmentTable.message_id,
            filename: supportAttachmentTable.filename,
            content_type: supportAttachmentTable.content_type,
            size: supportAttachmentTable.size,
                created_at: supportAttachmentTable.created_at,
            agent_access_approved_at: supportAttachmentTable.agent_access_approved_at,
            agent_access_approved_by: supportAttachmentTable.agent_access_approved_by,
          })
          .get();
        added.push(row);
      }
      return { result: added };
    });
  },
);
