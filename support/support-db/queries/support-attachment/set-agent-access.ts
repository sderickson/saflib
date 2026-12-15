import { supportDbManager } from "#instances.ts";
import { SupportAttachmentNotFoundError } from "#errors.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, eq } from "drizzle-orm";
import { supportAttachmentTable, type SupportAttachmentInfo } from "#schemas/support-attachment.ts";

/** Returned when the ticket has no attachment with the id. */
export type SetAgentAccessError = SupportAttachmentNotFoundError;

/**
 * Let agents download one attachment through the ops API (`approvedBy`: the
 * approving admin's id), or take that back (`approvedBy: null`).
 */
export const setAttachmentAgentAccess = queryWrapper(
  async (
    dbKey: DbKey,
    params: { ticketId: string; attachmentId: string; approvedBy: string | null },
  ): Promise<ReturnsError<SupportAttachmentInfo, SetAgentAccessError>> => {
    const db = supportDbManager.get(dbKey)!;
    const row = db
      .update(supportAttachmentTable)
      .set({
        agent_access_approved_at: params.approvedBy ? new Date() : null,
        agent_access_approved_by: params.approvedBy,
      })
      .where(
        and(
          eq(supportAttachmentTable.id, params.attachmentId),
          eq(supportAttachmentTable.ticket_id, params.ticketId),
        ),
      )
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
    if (!row) return { error: new SupportAttachmentNotFoundError() };
    return { result: row };
  },
);
