**@saflib/ory-kratos-vue**

---

# UserRef

A person, from their Kratos identity id: a tinted avatar with initials and their name (or email), and a hover card with their details and links to their pages (set once with `configureUserLinks`). Use it anywhere an admin page would show a user id. Lookups are batched, so a table of them makes one request; ids that can't be a person (like `system`) show as a short id, and deleted identities say so.

```ts
import UserRef from "@saflib/ory-kratos-vue/components/UserRef.vue";
```

Source: `components/UserRef.vue`

## Props

| Name    | Type                                         | Default     | Required | Description                                                                                                                                   |
| ------- | -------------------------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| id      | string                                       | —           | yes      | Kratos identity id.                                                                                                                           |
| variant | "full" \| "compact" \| "avatar" \| undefined | `"compact"` | no       | full: avatar, name and email (detail views). compact: avatar and name on one line (tables). avatar: avatar only; the hover card has the rest. |
