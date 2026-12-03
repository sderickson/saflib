[**@saflib/workflows-db**](../../../../index.md)

---

# Type Alias: ListByRunWorkflowLogParams

> **ListByRunWorkflowLogParams** = `object`

## Properties

### after\_seq?

> `optional` **after\_seq?**: `number`

Only rows inserted after this `seq` (pull newer than a known tip).

---

### afterContiguous?

> `optional` **afterContiguous?**: `boolean`

With `after_seq` and no `before_seq`: return the oldest `limit` rows
after the cursor (the next page toward the present) instead of the
newest ones. Used when the viewport is anchored in the middle of a log
and the reader scrolls down.

---

### anchor\_seq?

> `optional` **anchor\_seq?**: `number`

Anchor the page at this row (e.g. a direct message), then the next `limit` rows.

---

### before\_seq?

> `optional` **before\_seq?**: `number`

Only rows inserted before this `seq` (page older history).

---

### limit?

> `optional` **limit?**: `number`

Page size. Defaults to 100.

---

### run\_id

> **run\_id**: `string`

---

### step\_index?

> `optional` **step\_index?**: `number`

Anchor the page at the earliest log for this step, then the next `limit` rows.
