// Shared mappers between database models and API response types.
import type {
  SupportAttachmentInfo,
  SupportContextEntity,
  SupportMessageEntity,
  SupportTicketEntity,
} from "@saflib/support-db";
import type { SupportResponseBody } from "@saflib/support-spec";

type TicketResponse = SupportResponseBody["getSupportTicket"][200]["ticket"];
type MessageResponse = SupportResponseBody["getSupportTicket"][200]["messages"][number];
type AttachmentResponse = MessageResponse["attachments"][number];
type ContextResponse = SupportResponseBody["getSupportTicket"][200]["context"];

const iso = (d: Date | null) => (d ? d.toISOString() : null);

/** A ticket as its owner sees it (no assignee or other staff fields). */
export function ticketToUserResponse(t: SupportTicketEntity): TicketResponse {
  return {
    id: t.id,
    subject: t.subject,
    status: t.status,
    closed_by: t.closed_by,
    email_updates: t.email_updates,
    created_at: t.created_at.toISOString(),
    updated_at: t.updated_at.toISOString(),
    last_user_message_at: iso(t.last_user_message_at),
    last_staff_message_at: iso(t.last_staff_message_at),
    unread: isUnread(t),
  };
}

/** Staff replied after the user last opened the ticket. */
function isUnread(t: SupportTicketEntity): boolean {
  if (!t.last_staff_message_at) return false;
  return !t.user_read_at || t.last_staff_message_at > t.user_read_at;
}

/** An attachment's details (never its bytes). */
export function attachmentToResponse(a: SupportAttachmentInfo): AttachmentResponse {
  return {
    id: a.id,
    message_id: a.message_id,
    filename: a.filename,
    content_type: a.content_type as AttachmentResponse["content_type"],
    size: a.size,
    created_at: a.created_at.toISOString(),
  };
}

/**
 * A thread message; staff replies don't name the staff member. Pass the
 * ticket's attachments; the message keeps its own.
 */
export function messageToResponse(m: SupportMessageEntity, attachments: SupportAttachmentInfo[] = []): MessageResponse {
  return {
    id: m.id,
    ticket_id: m.ticket_id,
    author_kind: m.author_kind,
    body: m.body,
    created_at: m.created_at.toISOString(),
    attachments: attachments.filter((a) => a.message_id === m.id).map(attachmentToResponse),
  };
}

/** The context a ticket was filed with. */
export function contextToResponse(c: SupportContextEntity): ContextResponse {
  return { defaults: c.defaults, product: c.product };
}
