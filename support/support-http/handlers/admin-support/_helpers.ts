// Shared mappers between database models and API response types.
import type { DbKey } from "@saflib/drizzle";
import type {
  SupportAttachmentInfo,
  SupportDraftEntity,
  SupportMessageEntity,
  SupportNoteEntity,
  SupportTicketEntity,
} from "@saflib/support-db";
import { listDrafts } from "@saflib/support-db/queries/support-draft/list-drafts";
import type { SupportResponseBody } from "@saflib/support-spec";
import { attachmentToResponse, ticketToUserResponse, messageToResponse } from "../support/_helpers.ts";

type AdminTicket = SupportResponseBody["getSupportTicketAdmin"][200]["ticket"];
type AdminMessage = SupportResponseBody["getSupportTicketAdmin"][200]["messages"][number];
type Note = SupportResponseBody["getSupportTicketAdmin"][200]["notes"][number];
type Draft = SupportResponseBody["getSupportTicketAdmin"][200]["drafts"][number];
type Author = Note["author"];
type AdminAttachment = AdminMessage["attachments"][number];

/** A ticket as staff see it. */
export function ticketToAdminResponse(t: SupportTicketEntity, pendingDrafts: number): AdminTicket {
  return {
    ...ticketToUserResponse(t),
    user_id: t.user_id,
    assignee_user_id: t.assignee_user_id,
    work_status: t.work_status,
    verifier_user_id: t.verifier_user_id,
    reminder_sent_at: t.reminder_sent_at ? t.reminder_sent_at.toISOString() : null,
    pending_drafts: pendingDrafts,
  };
}

/** An attachment as staff see it: also whether agents may download it. */
export function attachmentToAdminResponse(a: SupportAttachmentInfo): AdminAttachment {
  return {
    ...attachmentToResponse(a),
    agent_access_approved_at: a.agent_access_approved_at ? a.agent_access_approved_at.toISOString() : null,
  };
}

/** A thread message, naming who wrote it, with its attachments (pass the ticket's). */
export function messageToAdminResponse(m: SupportMessageEntity, attachments: SupportAttachmentInfo[] = []): AdminMessage {
  return {
    ...messageToResponse(m, attachments),
    attachments: attachments.filter((a) => a.message_id === m.id).map(attachmentToAdminResponse),
    author_user_id: m.author_user_id,
  };
}

/** `user:<id>` or `ops_token:<id>`, plus the token's name, as the API's author object. */
export function authorToResponse(author: string, label: string | null): Author {
  if (author.startsWith("ops_token:")) {
    return { kind: "agent", user_id: null, token_id: author.slice("ops_token:".length), label };
  }
  return { kind: "admin", user_id: author.replace(/^user:/, ""), token_id: null, label: null };
}

/** A staff note. */
export function noteToResponse(n: SupportNoteEntity): Note {
  return {
    id: n.id,
    ticket_id: n.ticket_id,
    body: n.body,
    author: authorToResponse(n.author, n.author_label),
    created_at: n.created_at.toISOString(),
  };
}

/** A drafted reply. */
export function draftToResponse(d: SupportDraftEntity): Draft {
  return {
    id: d.id,
    ticket_id: d.ticket_id,
    body: d.body,
    notes: d.notes,
    author: authorToResponse(d.author, d.author_label),
    status: d.status,
    sent_message_id: d.sent_message_id,
    created_at: d.created_at.toISOString(),
    updated_at: d.updated_at.toISOString(),
  };
}

/** How many drafts on a ticket are waiting for review. */
export async function countPendingDrafts(dbKey: DbKey, ticketId: string): Promise<number> {
  const { result, error } = await listDrafts(dbKey, ticketId);
  if (error) throw error satisfies never;
  return result.filter((d) => d.status === "pending").length;
}
