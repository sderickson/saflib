[**@saflib/node-log-http**](../../../index.md)

---

# Interface: DevLogEntry

## Properties

### id

> **id**: `number`

Monotonic id for SSE `Last-Event-ID` / `?after=` pagination.

---

### level

> **level**: `string`

---

### message

> **message**: `string`

---

### meta?

> `optional` **meta?**: `unknown`

Extra args passed to Winston (e.g. `log.info("msg", { … })`),
JSON-serializable snapshot for the DevTools / HTTP viewers.

---

### operation\_name?

> `optional` **operation\_name?**: `string`

---

### req\_id?

> `optional` **req\_id?**: `string`

---

### service\_name?

> `optional` **service\_name?**: `string`

---

### subsystem\_name?

> `optional` **subsystem\_name?**: `string`

---

### timestamp?

> `optional` **timestamp?**: `string`
