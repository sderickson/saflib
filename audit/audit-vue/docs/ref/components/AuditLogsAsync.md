**@saflib/audit-vue**

---

# AuditLogsAsync

The admin audit log: what people and agents did (changes, sign-ins, ops API calls), newest first, filterable by user and start time, with actors shown as people. With `sealEnabled`, a button seals the current audit database and ships it to the archive bucket.

```ts
import AuditLogsAsync from "@saflib/audit-vue/pages/AuditLogsAsync.vue";
```

Source: `pages/AuditLogsAsync.vue`

## Props

| Name        | Type                 | Default | Required | Description                                                                           |
| ----------- | -------------------- | ------- | -------- | ------------------------------------------------------------------------------------- |
| sealEnabled | boolean \| undefined | `false` | no       | Show the "Seal &amp; ship archive" button (needs the audit seal route on the server). |
