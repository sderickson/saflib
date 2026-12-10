import type { SupportTicketEntity } from "@saflib/support-db";

/**
 * Tells people about ticket activity, by email or otherwise. Every message
 * is a link back to the site, never the text. The base product implements it
 * with its email service; omit it and nobody is told.
 */
export interface SupportNotifier {
  /** Staff replied; tell the user if `email_updates` is on. */
  staffReplied(ticket: SupportTicketEntity): Promise<void>;
  /** The user filed a ticket or replied; tell the assignee, or staff when unassigned. */
  userWrote(ticket: SupportTicketEntity, event: "created" | "replied"): Promise<void>;
  /** The ticket will close soon unless the user replies; tell them if `email_updates` is on. */
  reminder(ticket: SupportTicketEntity): Promise<void>;
  /** The ticket closed for lack of a reply; tell them if `email_updates` is on. */
  autoClosed(ticket: SupportTicketEntity): Promise<void>;
}
