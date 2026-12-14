import type { SupportResponseBody } from "@saflib/support-spec";

type Ticket = SupportResponseBody["getSupportTicket"][200]["ticket"];
type Message = SupportResponseBody["getSupportTicket"][200]["messages"][number];

/** A ticket as the user routes return it, for tests. */
export function makeTicket(overrides: Partial<Ticket> = {}): Ticket {
  const now = "2026-12-08T17:00:00.000Z";
  return {
    id: "t1",
    subject: "Can't download my form",
    status: "open",
    closed_by: null,
    email_updates: true,
    created_at: now,
    updated_at: now,
    last_user_message_at: now,
    last_staff_message_at: null,
    unread: false,
    ...overrides,
  };
}

/** A thread message, for tests. */
export function makeMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: "m1",
    ticket_id: "t1",
    author_kind: "user",
    body: "The download button does nothing.",
    created_at: "2026-12-08T17:00:00.000Z",
    attachments: [],
    ...overrides,
  };
}

type AdminTicket = SupportResponseBody["getSupportTicketAdmin"][200]["ticket"];

/** A ticket as the admin routes return it, for tests. */
export function makeAdminTicket(overrides: Partial<AdminTicket> = {}): AdminTicket {
  return {
    ...makeTicket(),
    user_id: "user-1",
    assignee_user_id: null,
    work_status: "unassigned",
    verifier_user_id: null,
    reminder_sent_at: null,
    pending_drafts: 0,
    ...overrides,
  };
}
