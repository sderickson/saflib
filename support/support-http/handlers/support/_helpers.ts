// Shared mappers between database models and API response types.
import type { SupportContextEntity, SupportMessageEntity, SupportTicketEntity } from "@saflib/support-db";
import type { SupportResponseBody } from "@saflib/support-spec";

type TicketResponse = SupportResponseBody["getSupportTicket"][200]["ticket"];
type MessageResponse = SupportResponseBody["getSupportTicket"][200]["messages"][number];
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
  };
}

/** A thread message; staff replies don't name the staff member. */
export function messageToResponse(m: SupportMessageEntity): MessageResponse {
  return {
    id: m.id,
    ticket_id: m.ticket_id,
    author_kind: m.author_kind,
    body: m.body,
    created_at: m.created_at.toISOString(),
  };
}

/** The context a ticket was filed with. */
export function contextToResponse(c: SupportContextEntity): ContextResponse {
  return { defaults: c.defaults, product: c.product };
}
