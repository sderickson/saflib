**@saflib/support-vue**

---

# AdminSupportTicketsAsync

The admin support inbox: tickets by status (waiting on staff first, the longest wait on top) and assignee (anyone, me, unassigned), with who filed each, its assignee and drafts waiting for review. Route it in the admin app with the ticket page (`AdminSupportTicketAsync.vue`) at `<path>/:id`.

```ts
import AdminSupportTicketsAsync from "@saflib/support-vue/pages/AdminSupportTicketsAsync.vue";
```

Source: `pages/AdminSupportTicketsAsync.vue`

## Props

| Name       | Type                                              | Default | Required | Description                                                                        |
| ---------- | ------------------------------------------------- | ------- | -------- | ---------------------------------------------------------------------------------- |
| ticketLink | (id: string) =&gt; RouteLocationRaw; \| undefined | —       | no       | Where a ticket's admin page is; defaults to `&lt;this page's path&gt;/&lt;id&gt;`. |
