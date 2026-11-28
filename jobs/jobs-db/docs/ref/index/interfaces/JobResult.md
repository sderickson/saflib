[**@saflib/jobs-db**](../../index.md)

---

# Interface: JobResult

Outcome of a terminal or failed attempt; `error_body` only on failure (≤ 8 KB).

## Properties

### error\_body?

> `optional` **error\_body?**: `string` \| `null`

---

### status\_code?

> `optional` **status\_code?**: `number`

---

### terminal\_reason?

> `optional` **terminal\_reason?**: `"exhausted"` \| `"permanent-status"` \| `"rejected-by-endpoint"` \| `"auth-unresolvable"` \| `"cancelled-by-admin"` \| `"cancelled-by-chain"` \| `"given-up-by-admin"` \| `null`
