[**@saflib/node-log-db**](../../index.md)

---

# Interface: LogLineInput

One log line to persist, before redaction. The transport builds these from
Winston's `info`; `ingestLogLines` takes them from outside the process
(platform services' logs, posted by a log shipper).

## Properties

### context\_id?

> `optional` **context\_id?**: `string` \| `null`

---

### context\_kind?

> `optional` **context\_kind?**: `string` \| `null`

---

### event?

> `optional` **event?**: `string` \| `null`

---

### fields?

> `optional` **fields?**: `Record`\<`string`, `unknown`\>

---

### level

> **level**: `"error"` \| `"warn"` \| `"info"` \| `"http"` \| `"verbose"` \| `"debug"` \| `"silly"`

---

### message

> **message**: `string`

---

### operation\_name?

> `optional` **operation\_name?**: `string` \| `null`

---

### request\_id?

> `optional` **request\_id?**: `string` \| `null`

---

### service\_name

> **service\_name**: `string` \| `null`

---

### subsystem\_name?

> `optional` **subsystem\_name?**: `string` \| `null`

---

### ts

> **ts**: `Date`

---

### user\_id?

> `optional` **user\_id?**: `string` \| `null`
