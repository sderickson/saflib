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

Add `supportAuditMap` (`@saflib/support-http/lib/audit-map`) to the
product's audit map so ticket changes are recorded.

Interfaces are in the [reference](./ref/index.md).
