**@saflib/support-vue**

---

# SupportTicketAsync

One of the user's support requests, for the account app: the thread with support's replies, a reply box, close or reopen, the email-updates switch, and the context it was sent with. Route it at `<support path>/:id`; it reads the ticket id from the route's `id` param. Another user's ticket is a 404.

```ts
import SupportTicketAsync from "@saflib/support-vue/pages/SupportTicketAsync.vue";
```

Source: `pages/SupportTicketAsync.vue`

## Props

| Name     | Type                          | Default | Required | Description                                                            |
| -------- | ----------------------------- | ------- | -------- | ---------------------------------------------------------------------- |
| listLink | RouteLocationRaw \| undefined | —       | no       | Where "All requests" goes; defaults to the parent of this page's path. |
