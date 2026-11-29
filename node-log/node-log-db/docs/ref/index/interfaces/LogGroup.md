[**@saflib/node-log-db**](../../index.md)

---

# Interface: LogGroup

## Properties

### context\_id

> **context\_id**: `string` \| `null`

The context id; for a lone line, null (see `line_id`).

---

### count

> **count**: `number`

Lines below `http` level (the application's own lines).

---

### errors

> **errors**: `number`

---

### first\_message

> **first\_message**: `string`

First line's message: the title of a lone line or a process start.

---

### first\_ts

> **first\_ts**: `Date`

---

### kind

> **kind**: `string` \| `null`

`request` | `job` | `cron` | `process`, or null for a lone line.

---

### last\_id

> **last\_id**: `number`

Newest line id in the group; groups are ordered by it.

---

### last\_ts

> **last\_ts**: `Date`

---

### line\_id

> **line\_id**: `number` \| `null`

For a lone line, its id.

---

### operation\_name

> **operation\_name**: `string` \| `null`

---

### request

> **request**: [`LogGroupRequestLine`](LogGroupRequestLine.md) \| `null`

---

### service\_name

> **service\_name**: `string` \| `null`

---

### user\_id

> **user\_id**: `string` \| `null`

---

### warnings

> **warnings**: `number`
