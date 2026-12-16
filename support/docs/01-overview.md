# Support tickets

Signed-in users file support requests from inside the app and follow them
there; staff answer from admin; agents read tickets and draft replies through
the ops API. Email only notifies, with a link back to the site.

| Package | Role |
| --- | --- |
| [`@saflib/support-db`](../support-db/docs/01-overview.md) | Tickets, messages, context, drafts and staff notes |
| `@saflib/support-spec` | OpenAPI contract for the user routes (`/support/*`) |
| [`@saflib/support-sdk`](../support-sdk/docs/01-overview.md) | TanStack Query hooks for those routes |
| [`@saflib/support-http`](../support-http/docs/01-overview.md) | Handlers, rate limits, audit map entries |

## Work status and verification

A ticket's `status` is the conversation (waiting on staff, waiting on the
user, closed). Separately, `work_status` tracks the fix: `unassigned`,
`assigned`, `in_progress`, `deployed`, `verified`, with an assignee (any
site admin): whoever has the next step, so the person fixing it, then the
person checking the fix once it's deployed. Admins set them on the ticket page; agents set
them through the ops API. A commit whose message has a
`Support-Ticket: <id>` line marks that ticket `deployed` when the deploy
that ships it starts (the deploy CLI writes the ids into the release
stamp, and the support source's `markDeployed` applies them), but only if
the ticket is assigned or in progress and its work status changed before
the commit, so a fix sent back to `in_progress` isn't re-marked by the
commit that didn't work.

## Attachments and agents

Agents reading a ticket through the ops API see each attachment's type and
size, never its bytes, until a site admin ticks "Agents may view" on it
(recorded with who and when, and in the audit log). Then
`GET /ops/support/tickets/{id}/attachments/{attachmentId}` serves it.

Being built in phases; see [`plans/support-tickets.md`](../../plans/support-tickets.md)
for what's done and what's next.
