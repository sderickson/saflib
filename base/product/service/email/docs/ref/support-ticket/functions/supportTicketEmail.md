[**@saflib/base-email**](../../index.md)

---

# Function: supportTicketEmail()

> **supportTicketEmail**(`params`): [`EmailContent`](../interfaces/EmailContent.md)

A support ticket notification. Link only: it says something happened and
links to the ticket, never the message text, so nothing sensitive sits in
inboxes. Replies by email don't reach the ticket, and the footer says so.

## Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `params`  | [`SupportTicketEmailParams`](../interfaces/SupportTicketEmailParams.md) |

## Returns

[`EmailContent`](../interfaces/EmailContent.md)
