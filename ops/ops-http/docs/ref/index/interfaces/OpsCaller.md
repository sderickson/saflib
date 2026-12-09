[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsCaller

What handlers see about the calling token (`res.locals.opsToken`).

## Properties

### exchangedFrom

> **exchangedFrom**: `string` \| `null`

Set when the caller is itself an exchanged (short-lived) token.

---

### expiresAt

> **expiresAt**: `Date` \| `null`

---

### id

> **id**: `string`

---

### name

> **name**: `string`

---

### scopes

> **scopes**: (`"ops:read"` \| `"ops:triage"` \| `"ops:alerts-ingest"` \| `"ops:exchange"` \| `"ops:query"` \| `"ops:report"` \| `"ops:logs-ingest"` \| `"ops:support"`)[]
