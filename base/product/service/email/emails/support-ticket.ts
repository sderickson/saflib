/** A rendered email: subject, HTML and plain-text bodies. */
export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

/**
 * What happened on a support ticket. To the user: `staff_replied`,
 * `reminder` (closing soon without a reply), `auto_closed`. To staff:
 * `created`, `user_replied`.
 */
export type SupportTicketEmailKind = "staff_replied" | "reminder" | "auto_closed" | "created" | "user_replied";

/** What {@link supportTicketEmail} needs. */
export interface SupportTicketEmailParams {
  kind: SupportTicketEmailKind;
  /** The ticket's page: the account app's for the user, admin's for staff. */
  link: string;
  /** For `reminder`: days until it closes on its own. */
  closesInDays?: number;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const copy: Record<SupportTicketEmailKind, (p: SupportTicketEmailParams) => { subject: string; line: string; button: string }> = {
  staff_replied: () => ({
    subject: "We replied to your support request",
    line: "There's a new reply on your support request.",
    button: "Read the reply",
  }),
  reminder: (p) => ({
    subject: "Is your support request resolved?",
    line: `We're waiting to hear back on your support request. If there's nothing more we can help with, it will close on its own in ${p.closesInDays ?? 7} days; reply or close it yourself any time.`,
    button: "Open your request",
  }),
  auto_closed: () => ({
    subject: "Your support request was closed",
    line: "We closed your support request because we hadn't heard back. If you still need help, you can reopen it.",
    button: "Open your request",
  }),
  created: () => ({
    subject: "New support ticket",
    line: "A user filed a support ticket.",
    button: "Open the ticket",
  }),
  user_replied: () => ({
    subject: "A user replied to a support ticket",
    line: "There's a new reply from the user on a support ticket.",
    button: "Open the ticket",
  }),
};

/**
 * A support ticket notification. Link only: it says something happened and
 * links to the ticket, never the message text, so nothing sensitive sits in
 * inboxes. Replies by email don't reach the ticket, and the footer says so.
 */
export function supportTicketEmail(params: SupportTicketEmailParams): EmailContent {
  const { subject, line, button } = copy[params.kind](params);
  const toUser = params.kind === "staff_replied" || params.kind === "reminder" || params.kind === "auto_closed";
  const footer = toUser
    ? "Replies to this email aren't added to your request; use the link above. You can turn these emails off on the request's page."
    : "Replies to this email don't reach the user; answer from admin.";
  const link = escapeHtml(params.link);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
  <style>
    body { font-family: sans-serif; line-height: 1.6; color: #333; background: #f8f9fa; margin: 0; }
    .container { max-width: 600px; margin: 20px auto; padding: 24px; background: #fff; border: 1px solid #ddd; border-radius: 8px; }
    .button { display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff !important; text-decoration: none; border-radius: 4px; }
    .button:hover { background-color: #0056b3; }
    .muted { color: #666; font-size: 0.95rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>${subject}</h1>
    <p>${escapeHtml(line)}</p>
    <p><a class="button" href="${link}">${button}</a></p>
    <p class="muted">${escapeHtml(footer)}</p>
  </div>
</body>
</html>
`;

  return { subject, html, text: `${line}\n\n${button}: ${params.link}\n\n${footer}` };
}
