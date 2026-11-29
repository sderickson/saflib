[**@saflib/node-log-db**](../../index.md)

---

# Interface: ListLogGroupsParams

## Properties

### contextId?

> `optional` **contextId?**: `string`

---

### cursor?

> `optional` **cursor?**: `string`

From a previous page's `nextCursor`.

---

### limit?

> `optional` **limit?**: `number`

Default 50, max 200.

---

### minLevel?

> `optional` **minLevel?**: `"error"` \| `"warn"` \| `"info"` \| `"http"` \| `"verbose"` \| `"debug"` \| `"silly"`

Groups with a line at this level or more severe.

---

### q?

> `optional` **q?**: `string`

Groups with a line matching this text.

---

### since?

> `optional` **since?**: `Date`

---

### until?

> `optional` **until?**: `Date`

---

### userId?

> `optional` **userId?**: `string`
