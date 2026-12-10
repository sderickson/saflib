[**@saflib/base-email**](../index.md)

---

# support-ticket

## Interfaces

| Interface                                                          | Description                                                       |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| [EmailContent](interfaces/EmailContent.md)                         | A rendered email: subject, HTML and plain-text bodies.            |
| [SupportTicketEmailParams](interfaces/SupportTicketEmailParams.md) | What [supportTicketEmail](functions/supportTicketEmail.md) needs. |

## Type Aliases

| Type Alias                                                       | Description                                                                                                                                                     |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [SupportTicketEmailKind](type-aliases/SupportTicketEmailKind.md) | What happened on a support ticket. To the user: `staff_replied`, `reminder` (closing soon without a reply), `auto_closed`. To staff: `created`, `user_replied`. |

## Functions

| Function                                              | Description                                                                                                                                                                                                                  |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [supportTicketEmail](functions/supportTicketEmail.md) | A support ticket notification. Link only: it says something happened and links to the ticket, never the message text, so nothing sensitive sits in inboxes. Replies by email don't reach the ticket, and the footer says so. |
