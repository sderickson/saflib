# @saflib/audit-vue

The admin audit log page: what people and agents did, newest first, filterable
by user, with actors shown as people. Add it to the admin SPA's routes:

```ts
import AuditLogsAsync from "@saflib/audit-vue/pages/AuditLogsAsync.vue";
```

It reads the audit routes `@saflib/audit-http` mounts on the product API. Pass
`sealEnabled` to show the button that seals the audit database and ships it to
the archive (see [audit](../../docs/01-overview.md) for sealing). Spread
`audit_vue_strings` (from `@saflib/audit-vue/strings`) into the SPA's strings,
and `auditVueMdiIconPaths` into its icon set.

See the [reference](./ref/index.md) for props.
