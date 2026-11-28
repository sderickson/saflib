[**@saflib/node-log-db**](../../index.md)

---

# Interface: ListLogsParams

## Properties

### contextId?

> `optional` **contextId?**: `string`

Lines from one request, job delivery, cron tick or process.

---

### cursor?

> `optional` **cursor?**: `string`

From a previous page's `nextCursor`.

---

### limit?

> `optional` **limit?**: `number`

Default 100, max 500.

---

### minLevel?

> `optional` **minLevel?**: `"error"` \| `"warn"` \| `"info"` \| `"http"` \| `"verbose"` \| `"debug"` \| `"silly"`

Include this level and anything more severe.

---

### q?

> `optional` **q?**: `string`

Free-text search over messages (each word matched as a literal).

---

### requestId?

> `optional` **requestId?**: `string`

---

### service?

> `optional` **service?**: `string`

---

### since?

> `optional` **since?**: `Date`

---

### templateHash?

> `optional` **templateHash?**: `string`

---

### until?

> `optional` **until?**: `Date`

---

### userId?

> `optional` **userId?**: `string`

Lines by one (pseudonymous) user.
