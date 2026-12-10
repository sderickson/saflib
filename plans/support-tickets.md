# Support tickets

> **Living document.** Whoever works on this (human or agent) keeps the
> **Status** section and **Decisions log** current as work lands. If you pick
> this up cold, read Status first, then Design, then the next open phase.

## Status

- **Phase:** all done: saflib and the product, both on branch
  `support-tickets` (unmerged). Not yet tried end to end in a running stack.
- **Last updated:** 2026-12-08
- **Next action:** owner review; try it end to end in dev (file from Help
  with a screenshot, draft with an ops token, send from admin, check the
  email in Sent emails and the unread count in Account › Support);
  turn on the `supportAutoClose` cron job in production.

| Phase | Description | State |
| ----- | ----------- | ----- |
| 1 | `support-db`, `support-spec`, `support-sdk`, `support-http`: tickets and messages, user routes | done |
| 2 | `support-vue`: the support dialog, context collection, the user's ticket pages | done |
| 3 | Admin: inbox and ticket pages, replies, status changes, assignment, staff notes | done |
| 4 | Ops API: agents read, draft and post staff notes; people edit and send in admin | done |
| 5 | Email notifications | done |
| 6 | Reminder and auto-close job | done |
| 7 | Base wiring (incl. backups), template, docs | done |
| 8 | Product bump: dialog mounted, product context added | done |
| 9 | Attachments on users' messages; unread staff replies (list chip, account nav count) | done |
| 10 | Product: retire the old support form; pages open the shared dialog | done |

## Context

A product's support today is a support email address (a Google group). That
works for a person but not for an agent: to hand a batch of requests to an
agent, the owner forwarded every email into one message and printed it. The
threads also carry none of what an agent needs to investigate: who the user
is, which page they were on, which records they mean.

Goal: users file support requests from inside the app and follow them there.
Agents can list and read tickets, with the context the app attached, and
draft replies. A person edits and sends every reply from admin. Email tells
users something happened and links back to the site.

Non-goals for now: inbound email (replying by email), importing old email
threads, tags, SLAs, canned replies, attachments.

The support email address stays, for users who can't sign in. Logged-out
intake is out of scope.

## Design

### Packages

A new suite under `saflib/support/`, laid out like `audit` and `ops`:

| Package | Role |
| --- | --- |
| `@saflib/support-db` | Tickets, messages, drafts, context; its own SQLite file |
| `@saflib/support-spec` | User routes (`/support/*`) and admin routes (`/admin/support/*`) |
| `@saflib/support-sdk` | TanStack Query hooks |
| `@saflib/support-http` | Handlers, email notifications, the reminder/auto-close handler, `opsSupportSource` for the ops API |
| `@saflib/support-vue` | The support dialog and context composables, the user's ticket pages, admin pages |

The agent routes (`/ops/support/*`) follow the existing ops structure: they
live in `ops-spec` and `ops-http`, which reads tickets through an
`OpsSupportSource` interface (like `OpsAuditSource`). `support-http`
implements it as `opsSupportSource`, and base passes it to
`createBaseOpsRouter`, so `ops` doesn't depend on `support-db`. The Overview
tile lives with the other tiles in `ops-http`.

Wiring lives in `base/product/service/support` like the other suites. Base
adds the support database to `backupDatabases` (see `baseBackupsConfig`)
and passes `opsSupportSource` to the ops router. Build
it with the workflows (`drizzle/update-schema`, `drizzle/add-query`,
`openapi/route`, `express/add-handler`, `vue/add-library-page`,
`cron/add-job`); phase 1 starts by checking `saf-workflow list` for the one
that adds a package suite.

### Data

- **`support_ticket`**: id, `user_id`, `subject`, `status`,
  `assignee_user_id` (a site admin, nullable), `closed_by`
  (`user` | `staff` | `auto`, null while open), `email_updates` (bool,
  default true), `created_at`, `updated_at`, `last_user_message_at`,
  `last_staff_message_at`, `reminder_sent_at`.
- **`support_message`**: id, `ticket_id`, `author_kind` (`user` | `staff`),
  `author_user_id`, `body` (plain text, shown as text, never as HTML),
  `created_at`. Messages aren't edited or deleted.
- **`support_draft`**: id, `ticket_id`, `body`, `notes` (what the drafter
  found, for staff only), `author` (ops token id or admin user id),
  `status` (`pending` | `sent` | `discarded`), `sent_message_id`,
  `created_at`, `updated_at`.
- **`support_note`**: staff-only notes on a ticket. id, `ticket_id`,
  `body`, `author_kind` (`admin` | `ops_token`), `author_user_id` or
  `author_token_id`, `created_at`. Shown in admin interleaved with the
  thread, with the admin's name, or the ops token's name for notes an
  agent posted (e.g. "maintenance agent"). Never shown to the user.
- **`support_context`**: one row per ticket, set when the ticket is created.
  `defaults` (JSON, collected by `support-vue`) and `product` (JSON, from the
  product's hooks). Capped in size (say 16 KB in total); the server rejects
  anything bigger rather than truncating it.

### Statuses

`open` (waiting on staff) → `waiting_on_user` → `closed`.

- User files a ticket → `open`.
- Staff sends a reply → `waiting_on_user` by default. The send form can
  choose to leave it `open` or close it instead.
- User replies → `open`, from either other status (so a reply reopens a
  closed ticket).
- User or staff closes it → `closed`. User or staff can reopen it.
- The job (phase 6): `waiting_on_user` with no user reply for 7 days → one
  reminder email; 7 days after that → `closed` with `closed_by: auto`. Both
  intervals configurable. **Never** auto-close an `open` ticket.

### Surfaces

**User (signed-in session, owner only):**

- `POST /support/tickets`: subject, body, context, `email_updates`
- `GET /support/tickets`: my tickets
- `GET /support/tickets/{id}`: thread (no drafts, no context internals
  beyond what they sent)
- `POST /support/tickets/{id}/messages`: reply
- `PATCH /support/tickets/{id}`: close, reopen, toggle `email_updates`

Ticket creation and replies are rate limited per user (`@saflib/rate-limit`).

**Admin (`site-admin-only`):**

- Inbox: list and filter by status and assignee ("mine", unassigned,
  anyone), with `open` first, oldest first; the assignee and the
  pending-draft count on each row.
- Ticket: thread with staff notes interleaved, context panel, link to the
  user, pending drafts.
- Assign or unassign the ticket to any site admin (including yourself). An
  assignee gets the staff emails for that ticket instead of the shared
  staff address.
- Add a staff note.
- Send a reply (from scratch or from a draft, edited), with the status to
  move to. Sending a draft marks it `sent` and links the message.
- Discard a draft; change status.

**Ops (agents, ops token):**

- `GET /ops/support/tickets?status=`: list
- `GET /ops/support/tickets/{id}`: thread, staff notes, context and
  drafts. Subject,
  bodies and context are user-written: return them under `untrusted`, per
  the runbook's untrusted-content rule.
- `POST /ops/support/tickets/{id}/drafts`: body and notes
- `POST /ops/support/tickets/{id}/notes`: a staff note, recorded against
  the token
- New scope `ops:support` for drafts and notes. Agents can't send, change
  status or assign. `ops:read` lists and reads.
- Digest: an Overview tile with tickets waiting on staff and drafts to
  review, both `todo`. A runbook section for the support loop: list `open`,
  read, investigate with the rest of the ops API, note what you found,
  draft.

### The support dialog (`support-vue`)

- `SupportDialog`: subject, message, the email-updates checkbox (on), and
  the context that will be sent with the ticket, rendered in full: the
  same object the dialog submits, collected when the dialog opens, shown
  as labelled key/value rows (nested values expandable). What the user
  sees is exactly what's sent.
- Default context, collected when the dialog opens: the vue-router route
  (`fullPath`, `name`, `params`; query as-is), app version/build, user agent,
  viewport, locale, time zone.
- Product context, two ways:
  - `installSupport(app, { collectContext })`: an app-wide function that
    returns extra keys.
  - `useSupportContext(() => ({ ... }))`: a page or component adds keys while
    mounted and they're removed on unmount. That's how a record page
    attaches the record the user is looking at.
  - Collected values are merged under `product`; the defaults stay under
    `defaults`, so a product can't overwrite them.
- User pages, in the account client, as a "Support" item after
  "Sessions": the user's tickets, a "New request" button that opens the
  dialog, and a thread page with reply, close/reopen and the email toggle.
  Library pages in `support-vue`, mounted by the template's account
  client.

### Email (phase 5)

Sent through the product's `EmailService`, with templates in base email.

- **To the user** (if `email_updates`): staff replied; reminder before
  auto-close; auto-closed. Link only: the email says something happened and
  links to the ticket on the site, where they read it and reply, close or
  reopen. No message text, so nothing sensitive sits in inboxes.
- **To staff**: new ticket; user replied. To the assignee if there is one,
  otherwise to a staff address from an env var. Also link only.
- Reply-To is the support address, so a user who replies to the email
  reaches a person instead of a bounce. The footer says replies by email
  aren't added to the ticket.

### Audit

Audit map entries: admin sends, status changes, assignment, notes and
draft discards always; ops drafts and notes always; ops reads `machineOnly`. User ticket creation and
replies are worth recording too (decide in phase 1).

## Done when

- A signed-in user files a ticket from the dialog, with route and product
  context attached, sees it in their list, and gets an email when staff
  reply.
- An agent with an exchanged ops token lists open tickets, reads one with its
  context, posts a staff note and leaves a draft; the Overview shows it as
  `todo`, and admin shows the note under the token's name.
- An admin assigns a ticket to another site admin, who then gets its staff
  emails.
- The support database is in the backups.
- An admin edits and sends the draft from the ticket page; the ticket moves
  to `waiting_on_user`.
- Unanswered `waiting_on_user` tickets get a reminder, then close; a user
  reply reopens them.
- `npm run verify -- --full` passes in saflib and the product.

## Decisions log

- 2026-12-08: Email is one-way; replies happen on the site. Inbound email
  (quoted text, signatures, spam, threading) is where these systems get
  messy; revisit only if users keep replying by email.
- 2026-12-08: Agents draft; a person edits and sends every reply from
  admin. Replies are customer-facing.
- 2026-12-08: The support email address stays for users who can't sign in;
  no logged-out intake.
- 2026-12-08: The dialog collects vue-router route and client details by
  default; products add their own context app-wide or per page.
- 2026-12-08: Auto-close only acts on tickets waiting on the user.
- 2026-12-08: Emails carry a link only, never message text.
- 2026-12-08: Agent routes follow the ops structure: `ops-spec`/`ops-http`
  with an `OpsSupportSource` from `support-http`.
- 2026-12-08: Staff-only notes on tickets; agents can post them, shown with
  the posting token's name.
- 2026-12-08: The support database is backed up with the others.
- 2026-12-08: User pages go in the account client, as "Support" after
  "Sessions", with a way to open a new ticket.
- 2026-12-08: Admins can assign tickets to any site admin.
- 2026-12-08: The dialog shows the full context it will send, exactly as
  sent.
- 2026-12-08 (phase 1): User routes need any session (no verified email or
  MFA), since trouble with those is a reason to ask for help. Filing and
  replying share a per-user hourly limit (default 20). Ticket changes by the
  user are audited too (`supportAuditMap`). All tables were added in phase 1
  so later phases only add queries.
- 2026-12-08 (phase 1): `sdk/add-query` and `sdk/add-mutation` scaffold the
  product SDK layout (fakes, `#client.ts`), which saflib SDKs don't use, so
  `support-sdk` was written by hand like `cron-sdk`. A candidate for the
  workflows-fit work. `openapi/route` derives operation ids from the file
  path (`createTicketSupport`); they were renamed by hand.
- 2026-12-08 (phase 3): The admin ticket page interleaves messages and staff
  notes by time; drafts sit below the thread with "Edit and send" (fills the
  reply box; sending marks the draft sent) and "Discard". The reply box picks
  what happens next: wait for the user (default), keep open, or close.
- 2026-12-08 (phase 4): New scope `ops:support` for drafts and notes; reads
  need `ops:read`. Subjects, messages and context are under `untrusted`.
  `opsSupportSource` and `supportDigestTile` are structural (support doesn't
  depend on ops, nor ops on support), like `opsAuditSource`. The Overview
  tile is `todo` (never counts toward attention); the admin sidebar's Support
  badge reads its "N waiting".
- 2026-12-08 (phase 5): Templates in base email (`supportTicketEmail`), the
  notifier in base's http-app (`baseSupportNotifier`). Staff emails go to the
  assignee, else `ADMIN_EMAILS` (no new env var). From and Reply-To are
  constants in `http-app/support.ts` for the product to set; Reply-To is
  unset in base.
- 2026-12-08 (phase 6): The pass is a maintenance route
  (`POST /maintenance/support-auto-close`, site admin) enqueued by the
  `supportAutoClose` cron job (daily 15:00 UTC), like the audit seal. Cron
  jobs start disabled. "Waiting since" is staff's last reply, else the
  ticket's last update.
- 2026-12-08 (phase 7): The support DB lives in base-db's data folder
  (`getBaseSupportDbKey` in `@saflib/base-db/support-db`), already a
  persistent volume in dev and production, so no deploy changes. Help sits in
  the base layout (`showSupport`, on for app and account) and links to the
  ticket in the account app (`ticketHref`). App-wide context is the
  deployment name (`base-clients-common/clients/support`); the app home page
  adds `email_verified` as an example of page context. `support-spec`
  exports no `jsonSpec` (nothing needs the whole spec; the base audit-map
  test checks against the audited operations' fragments).
- 2026-12-08 (phase 8): In the product the account menu's "Support" opens
  the dialog (the old form page stays for its other links; see Open
  questions). Product context: the selected org (layout) and the matter
  (matter detail page). Emails come from the product's own template in its
  http-app (it has no email package), with Reply-To the support address.

- 2026-12-08 (review): Owner answers. Attachments before retiring the old
  form; staff emails go only to the assignee (as built); the 7 + 7 day
  windows stay defaults, not settings; Account › Support counts tickets with
  an unread staff reply.
- 2026-12-08 (phase 9): Attachments (`support_attachment`) are on user
  messages only: the dialog and the reply box file the message, then upload
  to it (`POST /support/tickets/{id}/messages/{messageId}/attachments`).
  Up to 5 per message, 10 MB each, 15 MB per upload; PNG, JPEG, GIF, WebP
  or PDF, decided by the bytes, not the name or the browser's type. The
  bytes live in the support DB as blobs, so backups carry them and nothing
  else stores files. Downloads send the stored type with `nosniff`, a
  sandboxing CSP and `Cross-Origin-Resource-Policy: same-site` (helmet's
  `same-origin` would stop the app's `<img>` loading from the API
  subdomain); images inline, PDFs download. Unread is `user_read_at` on the
  ticket: opening it (`GET`) or replying marks it read; `unread` is staff's
  last reply after that. Agents don't see attachments yet.
- 2026-12-08 (phase 10): `useSupportDialog()` is the one shared dialog
  state: layouts bind it, pages call `open({ subject, body })`. In the
  product the old `/support` form, its `submitSupport` route and SDK request
  are gone; in-page links open the dialog (the form picker prefills a form
  request with the search), `/support` redirects home with the dialog open,
  and the footer goes to Account › Support. New tickets ping the team's
  Slack channel as the form did.

- 2026-12-09 (polish): Users no longer see the context: the owner found it
  unhelpful to them, so the dialog and ticket page don't show it (it's still
  collected and sent, and staff see it in admin, the route as its path).
  Attachment images load through the API into `blob:` URLs, since the apps'
  CSP doesn't allow the API for `img-src` (as the ops graphs do); helmet's
  same-origin resource policy stays. The user's ticket page is a
  conversation in a 760px column with attach and send in the reply box and
  settings in a menu; the admin ticket page uses the admin panels and grids.

## Open questions

- Should agents see attachments through the ops API (names and types in the
  ticket, maybe a download route under `ops:read`)? Screenshots would help
  them investigate, but they're user content to treat as untrusted.
