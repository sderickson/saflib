**@saflib/base-clients-common**

---

# BaseLayout

```ts
import BaseLayout from "@saflib/base-clients-common/components/base-layout";
```

Source: `components/base-layout/BaseLayout.vue`

## Props

| Name            | Type                       | Default | Required | Description                                                                                                                            |
| --------------- | -------------------------- | ------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| requireAuth     | boolean \| undefined       | —       | no       | When true, redirect to login with `return_to` if the session resolves unauthenticated.                                                 |
| sidebarLinks    | SidebarLink[] \| undefined | —       | no       | —                                                                                                                                      |
| devSidebarLinks | SidebarLink[] \| undefined | —       | no       | Development-only observability links (Loki, Prometheus, etc. in production).                                                           |
| showSupport     | boolean \| undefined       | —       | no       | Show "Help" when signed in: the support dialog, which files a ticket with the page's context. The SPA registers `support_vue_strings`. |

## Slots

| Name           | Bindings     | Description |
| -------------- | ------------ | ----------- |
| app-bar-append | &#123;&#125; | —           |
| default        | &#123;&#125; | —           |
