**@saflib/support-vue**

---

# AdminSupportTicketAsync

One support ticket for site admins: the thread with staff notes in order (agents' notes under their ops token's name), drafts to edit and send or discard, a reply box (with what happens next: wait for the user, keep it open, or close it), a staff note box, and the details panel: who filed it, assignee (any site admin), status, email updates and the context it was sent with. Route it at `<inbox path>/:id`.

```ts
import AdminSupportTicketAsync from "@saflib/support-vue/pages/AdminSupportTicketAsync.vue";
```

Source: `pages/AdminSupportTicketAsync.vue`

## Props

| Name     | Type                          | Default | Required | Description                                                           |
| -------- | ----------------------------- | ------- | -------- | --------------------------------------------------------------------- |
| listLink | RouteLocationRaw \| undefined | —       | no       | Where "All tickets" goes; defaults to the parent of this page's path. |
