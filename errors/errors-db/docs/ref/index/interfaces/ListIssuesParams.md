[**@saflib/errors-db**](../../index.md)

---

# Interface: ListIssuesParams

## Properties

### cursor?

> `optional` **cursor?**: `string`

Opaque offset from a previous page.

---

### kinds?

> `optional` **kinds?**: `string`[]

---

### levels?

> `optional` **levels?**: (`"warn"` \| `"error"` \| `"fatal"`)[]

---

### limit?

> `optional` **limit?**: `number`

Default 50, max 200.

---

### newInWindow?

> `optional` **newInWindow?**: `boolean`

Only issues first seen in the window.

---

### regressedInWindow?

> `optional` **regressedInWindow?**: `boolean`

Only issues whose status changed to `regressed` in the window.

---

### seenInWindow?

> `optional` **seenInWindow?**: `boolean`

Only issues seen at all in the window.

---

### sort?

> `optional` **sort?**: `"first_seen"` \| `"last_seen"` \| `"count"` \| `"window_count"`

---

### statuses?

> `optional` **statuses?**: (`"open"` \| `"resolved"` \| `"ignored"` \| `"regressed"`)[]

---

### windowSince?

> `optional` **windowSince?**: `Date`

Window for `window_count` and the `seen` filters. Default 24h ago.
