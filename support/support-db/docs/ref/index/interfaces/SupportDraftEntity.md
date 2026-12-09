[**@saflib/support-db**](../../index.md)

---

# Interface: SupportDraftEntity

A reply drafted for staff to review, usually by an agent through the ops
API. Staff edit it and send it as a message, or discard it; the user never
sees a draft.

## Properties

### author

> **author**: `string`

`user:<id>` (a site admin) or `ops_token:<id>` (an agent).

---

### author\_label

> **author\_label**: `string` \| `null`

The ops token's name when it was written, so it reads right after the token is revoked.

---

### body

> **body**: `string`

---

### created\_at

> **created\_at**: `Date`

---

### id

> **id**: `string`

---

### notes

> **notes**: `string` \| `null`

What the drafter found or wants staff to check; staff only.

---

### sent\_message\_id

> **sent\_message\_id**: `string` \| `null`

The message it became, once sent.

---

### status

> **status**: `"pending"` \| `"sent"` \| `"discarded"`

---

### ticket\_id

> **ticket\_id**: `string`

---

### updated\_at

> **updated\_at**: `Date`
