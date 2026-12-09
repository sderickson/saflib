# Overview

`@saflib/support-db` stores support tickets in their own SQLite file
(`support-<deployment>.sqlite`), shared by both blue-green colors (WAL plus a
busy timeout).

| Table             | What it holds                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| `support_ticket`  | One per request: owner, subject, status, assignee, who closed it, the email toggle, last-message and reminder times |
| `support_message` | The thread the user sees, from the user or staff; never edited                                                      |
| `support_context` | What the app attached when the ticket was filed: `defaults` from the support library and `product` from the product |
| `support_draft`   | Replies drafted for staff (usually by an agent), until sent or discarded                                            |
| `support_note`    | Staff-only notes, from site admins or agents                                                                        |

Statuses: `open` (waiting on staff) → `waiting_on_user` → `closed`.
`addMessage` moves a ticket along with each message: a user reply makes it
`open` (reopening it if closed), and any message restarts the auto-close
clock by clearing `reminder_sent_at`.

Import queries by leaf path (`@saflib/support-db/queries/support-ticket/create-ticket`);
entity types and errors come from the package root. Each query's interface is
in the [reference](./ref/index.md). The design is in
[`plans/support-tickets.md`](../../../plans/support-tickets.md).
