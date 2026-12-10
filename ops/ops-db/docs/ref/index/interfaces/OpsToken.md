[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsToken

A machine credential for the ops API. Only the SHA-256 of the token is
stored; the plaintext is shown once, at creation.

## Properties

### created\_at

> **created\_at**: `Date`

---

### created\_by

> **created\_by**: `string` \| `null`

Kratos identity id of the admin who created it.

---

### exchanged\_from

> **exchanged\_from**: `string` \| `null`

Id of the token this one was exchanged for (`POST /ops/tokens/exchange`);
null for tokens an admin created. Revoking that token revokes this one.

---

### expires\_at

> **expires\_at**: `Date` \| `null`

---

### id

> **id**: `string`

Opaque id, safe to log and to show in admin UIs.

---

### last\_used\_at

> **last\_used\_at**: `Date` \| `null`

Updated at most once per minute per token.

---

### name

> **name**: `string`

Human label, e.g. "maintenance agent (GitHub Actions)".

---

### revoked\_at

> **revoked\_at**: `Date` \| `null`

---

### scopes

> **scopes**: (`"ops:read"` \| `"ops:triage"` \| `"ops:alerts-ingest"` \| `"ops:exchange"` \| `"ops:query"` \| `"ops:report"` \| `"ops:logs-ingest"` \| `"ops:support"`)[]

---

### token\_hash

> **token\_hash**: `string`

Hex SHA-256 of the full token string.

---

### token\_prefix

> **token\_prefix**: `string`

First characters of the secret after `safops_`, for recognizing a token.
