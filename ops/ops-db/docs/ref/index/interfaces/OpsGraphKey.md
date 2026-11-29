[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsGraphKey

HMAC keys for signed graph links (`/ops/metrics/graph.*`). The newest
active key signs; any active key verifies. Created on first use, so there
is no secret to deploy. Revoking a key breaks every link it signed.

## Properties

### created\_at

> **created\_at**: `Date`

---

### id

> **id**: `string`

---

### revoked\_at

> **revoked\_at**: `Date` \| `null`

---

### secret

> **secret**: `string`

32 random bytes, base64url.
