import type { EmailService } from "@saflib/email-service";
import { linkToHref } from "@saflib/links";
import { accountLinks, adminLinks } from "@saflib/base-links";
import { supportTicketEmail, type SupportTicketEmailKind } from "@saflib/base-email/emails/support-ticket";
import { adminEmailsFromEnv } from "@saflib/ops-http";
import { resolveEmailFromIdentityId } from "@saflib/ory-kratos-http";
import type { SupportNotifier } from "@saflib/support-http/lib/notifier";
import type { SupportTicketEntity } from "@saflib/support-db";

/** Who support emails come from. */
const supportFrom = "Base <noreply@saflib.com>";
/**
 * Where replies to support emails go: a person, not a bounce (replies by
 * email aren't added to the ticket). Unset: replies go to `supportFrom`.
 */
const supportReplyTo: string | undefined = undefined;

/**
 * Link-only support emails (`supportTicketEmail`). The user hears about staff
 * replies, the reminder and the auto-close when `email_updates` is on; staff
 * hear about new tickets and user replies: the assignee if there is one,
 * otherwise every site admin (`ADMIN_EMAILS`).
 */
export function baseSupportNotifier(
  getEmail: () => EmailService,
  /** A user's email by id; Kratos's admin API by default (tests pass their own). */
  lookupEmail: (userId: string) => Promise<string | null> = resolveEmailFromIdentityId,
): SupportNotifier {
  const send = async (to: string[], kind: SupportTicketEmailKind, link: string) => {
    if (to.length === 0) return;
    const { subject, html, text } = supportTicketEmail({ kind, link });
    await getEmail().sendEmail({ from: supportFrom, to, subject, html, text, ...(supportReplyTo ? { reply_to: supportReplyTo } : {}) });
  };
  const toUser = async (ticket: SupportTicketEntity, kind: SupportTicketEmailKind) => {
    if (!ticket.email_updates) return;
    const email = await lookupEmail(ticket.user_id);
    if (!email) return;
    await send([email], kind, linkToHref(accountLinks.supportTicket!, { params: { id: ticket.id } }));
  };
  return {
    staffReplied: (ticket) => toUser(ticket, "staff_replied"),
    reminder: (ticket) => toUser(ticket, "reminder"),
    autoClosed: (ticket) => toUser(ticket, "auto_closed"),
    async userWrote(ticket, event) {
      const assignee = ticket.assignee_user_id ? await lookupEmail(ticket.assignee_user_id) : null;
      const to = assignee ? [assignee] : adminEmailsFromEnv();
      await send(to, event === "created" ? "created" : "user_replied", linkToHref(adminLinks.supportTicket!, { params: { id: ticket.id } }));
    },
  };
}
