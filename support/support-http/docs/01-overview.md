# Overview

`@saflib/support-http` serves the support routes from
[`@saflib/support-spec`](../../support-spec/openapi.yaml):

- `/support/tickets*`: the signed-in user's own tickets. Filing, listing,
  reading (with the thread and context), closing or reopening, the email
  toggle, and replying. Another user's ticket is a 404.
- `/admin/support/tickets*`: site admins. The inbox (filter by status and
  assignee), a ticket with its thread, staff notes, drafts and context;
  replying (from scratch or from a draft, as edited), status and assignment,
  notes, and discarding drafts.

Give `createSupportRouter` a `notifier` (`lib/notifier`) to tell people
about activity: the user when staff reply, staff when a user writes. A failed
notification is logged and doesn't fail the request.

Mount `createSupportRouter` (from `@saflib/support-http/router`) on the
product's API app. It connects the support database unless given a `dbKey`.
Filing and replying count against a per-user hourly limit (`writesPerHour`,
default 20); give a SQLite `rateLimitStore` on the shared volume so both
colors share counts. A ticket's context is capped at 16 KB as JSON (413).

Tickets are numbered. Give a `ticketIdPrefix` naming the product
(`ticketIdPrefix: "DESK"`) so ids read `DESK-7` and a ticket mentioned in a
commit or a conversation says which product it's from; without one they're
`1`, `2`, ... Tickets filed before numbering keep their random ids.

Add `supportAuditMap` (`@saflib/support-http/lib/audit-map`) to the
product's audit map so ticket changes are recorded.

Interfaces are in the [reference](./ref/index.md).

## Agents (ops API)

`opsSupportSource({ getDbKey })` plugs tickets into the ops API
(`createOpsRouter({ support })`): agents list and read tickets at
`/ops/support/*` with `ops:read`, and with `ops:support` draft replies and
post staff notes, recorded under the token's name. Agents never send; a
site admin edits and sends a draft from the admin ticket page.
`supportDigestTile({ getDbKey })` adds a tile to the admin Overview
(`createOpsRouter({ digestTiles })`): tickets waiting on staff and drafts to
review. The agent's side is in the ops agent runbook.

## Reminders and auto-close

`POST /maintenance/support-auto-close` runs the daily pass: a ticket
waiting on the user for a week without a reply gets a reminder, and one
still waiting a week after that closes with `closed_by: auto`. Tickets
waiting on staff are never touched. Enqueue it from a cron job (base's
`supportAutoClose`, off until an admin turns it on).

## Notifications

Pass a `SupportNotifier` to `createSupportRouter({ notifier })`; the
auto-close pass uses it too. Base implements it with its email service and the
link-only `supportTicketEmail` template: the user hears about staff replies,
the reminder and the auto-close when `email_updates` is on; staff (the
assignee, else the shared address) hear about new tickets and user replies.
