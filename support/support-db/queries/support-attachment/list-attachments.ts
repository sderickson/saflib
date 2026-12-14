import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { asc, eq } from "drizzle-orm";
import { supportAttachmentTable, type SupportAttachmentInfo } from "#schemas/support-attachment.ts";

/** A ticket's attachments without their bytes, oldest first. Empty for an unknown ticket. */
export const listAttachments = queryWrapper(
  async (dbKey: DbKey, ticketId: string): Promise<ReturnsError<SupportAttachmentInfo[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    const rows = db
      .select({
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
      .from(supportAttachmentTable)
      .where(eq(supportAttachmentTable.ticket_id, ticketId))
      .orderBy(asc(supportAttachmentTable.created_at), asc(supportAttachmentTable.id))
      .all();
    return { result: rows };
  },
);
