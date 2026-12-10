**@saflib/support-vue**

---

# SupportTicketsAsync

The user's support requests, for the account app: each request's status, linking to its page, and a "New request" button that opens the support dialog. Route it at the account app's support path, with the ticket page (`SupportTicketAsync.vue`) at `<path>/:id`.

```ts
import SupportTicketsAsync from "@saflib/support-vue/pages/SupportTicketsAsync.vue";
```

Source: `pages/SupportTicketsAsync.vue`

## Props

| Name       | Type                                              | Default | Required | Description                                                                  |
| ---------- | ------------------------------------------------- | ------- | -------- | ---------------------------------------------------------------------------- |
| ticketLink | (id: string) =&gt; RouteLocationRaw; \| undefined | —       | no       | Where a ticket's page is; defaults to `&lt;this page's path&gt;/&lt;id&gt;`. |
