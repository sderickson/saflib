[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsNotifierState

Rate-limit and batching state for one notification channel (e.g.
"email"). Events after `cursor` haven't been sent; the cursor only moves
when a notification goes out, so rate-limited events roll into the next.

## Properties

### channel

> **channel**: `string`

---

### cursor

> **cursor**: `Date`

---

### day

> **day**: `string`

UTC date (YYYY-MM-DD) that `sent_today` counts.

---

### last\_sent\_at

> **last\_sent\_at**: `Date` \| `null`

---

### sent\_today

> **sent\_today**: `number`
