[**@saflib/errors-db**](../../index.md)

---

# Interface: RecordOccurrenceInput

## Properties

### errorName?

> `optional` **errorName?**: `string`

---

### fields?

> `optional` **fields?**: `Record`\<`string`, `unknown`\>

---

### fingerprint?

> `optional` **fingerprint?**: `string`

Explicit grouping key (see `ErrorReportOptions.fingerprint`).

---

### kind

> **kind**: `string`

---

### level

> **level**: `"warn"` \| `"error"` \| `"fatal"`

---

### message

> **message**: `string`

---

### operationName?

> `optional` **operationName?**: `string` \| `null`

---

### requestId?

> `optional` **requestId?**: `string` \| `null`

---

### serviceName

> **serviceName**: `string` \| `null`

---

### stack?

> `optional` **stack?**: `string`

---

### ts?

> `optional` **ts?**: `Date`

---

### version?

> `optional` **version?**: `string` \| `null`

Build that produced it, e.g. a commit.
