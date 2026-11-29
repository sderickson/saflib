# @saflib/ory-kratos-vue

People in the admin, from Kratos identity ids:

- `UserRef` shows a person (avatar, name, a hover card with links). Use it
  anywhere an admin page would show a user id; lookups are batched.
- `ActorChip` shows a non-human actor (cron, ops token, webhook, job, system)
  in the same slot.
- `UserPicker` picks a user, for "filter by user".
- `UsersAsync` is the admin Users page.

```ts
import UserRef from "@saflib/ory-kratos-vue/components/UserRef.vue";
import UsersAsync from "@saflib/ory-kratos-vue/pages/UsersAsync.vue";
import { configureUserLinks } from "@saflib/ory-kratos-vue/lib/user-links";
```

Call `configureUserLinks` once at admin startup so hover cards link to a
person's pages. The components call the site-admin identity routes that
`@saflib/ory-kratos-http` mounts on the product API. Spread
`ory_kratos_vue_strings` (from `@saflib/ory-kratos-vue/strings`) into the SPA's
strings, and `oryKratosVueMdiIconPaths` into its icon set.

See the [reference](./ref/index.md) for props.
