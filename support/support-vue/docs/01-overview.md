# @saflib/support-vue

Support for SAF apps, in three parts:

- **The support dialog** (`components/SupportDialog.vue`), for any app. Place
  it once in the layout and open it from a help button. The user writes a
  subject and message, chooses email updates, and sees the context that will
  be attached, collected when the dialog opens and sent exactly as shown.
- **The user's support pages**, for the account app: `SupportTicketsAsync.vue`
  (their requests, with "New request") and `SupportTicketAsync.vue` (one
  request: thread, reply, close or reopen, email updates).
- **Admin pages** for answering tickets: `AdminSupportTicketsAsync.vue` (the
  inbox, by status and assignee) and `AdminSupportTicketAsync.vue` (one
  ticket: thread with staff notes, drafts to edit and send, reply, notes,
  assignment, status and context). They use `UserRef` from
  `@saflib/ory-kratos-vue`, so the admin app needs its identity routes.

```ts
import SupportDialog from "@saflib/support-vue/components/SupportDialog.vue";
import SupportTicketsAsync from "@saflib/support-vue/pages/SupportTicketsAsync.vue";
import SupportTicketAsync from "@saflib/support-vue/pages/SupportTicketAsync.vue";
import {
  configureSupport,
  useSupportContext,
} from "@saflib/support-vue/composables/support-context";
```

Route the ticket page at `<support path>/:id`; the list links there by
default (pass `ticketLink` to change it).

## Context

Every ticket carries `defaults` (the vue-router route, app version, browser,
window size, locale and time zone) and `product` values:

- `configureSupport({ appVersion, collectContext })` at startup sets the app
  version and app-wide values.
- `useSupportContext(() => ({ record_id: id.value }))` in a page or component
  adds values while it's mounted.

Values must survive `JSON.stringify`; they're collected when the dialog opens.

Register its copy and icons in the SPA: spread `support_vue_strings`
(from `@saflib/support-vue/strings`) into the SPA's strings, and
`supportVueMdiIconPaths` (from `@saflib/support-vue/mdi-icons`) into its
icon set.

See the [reference](./ref/index.md) for props.
