[**@saflib/audit-db**](../../../../index.md)

---

# Type Alias: ListAuditEventsByTimestampParams

> **ListAuditEventsByTimestampParams** = `object`

## Properties

### cursor?

> `optional` **cursor?**: `string`

---

### eventPrefix?

> `optional` **eventPrefix?**: `string`

Only event types starting with this (exact, case-sensitive), e.g. `kratos.`.

---

### from?

> `optional` **from?**: `Date` \| `number`

---

### limit?

> `optional` **limit?**: `number`

---

### order?

> `optional` **order?**: `"asc"` \| `"desc"`

Default `asc` (oldest first). Use `desc` for newest first (admin UI).

---

### to?

> `optional` **to?**: `Date` \| `number`

---

### userId?

> `optional` **userId?**: `string`

Only events where this user is the actor or the one acted for.
