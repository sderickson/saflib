[**@saflib/jobs-db**](../../index.md)

---

# Interface: JobEntity

## Properties

### attempt

> **attempt**: `number`

---

### authority

> **authority**: [`JobAuthority`](../type-aliases/JobAuthority.md)

---

### concurrency\_key

> **concurrency\_key**: `string` \| `null`

---

### created\_at

> **created\_at**: `Date`

---

### dedupe\_key

> **dedupe\_key**: `string` \| `null`

---

### enqueued\_by\_operation\_id

> **enqueued\_by\_operation\_id**: `string`

---

### finished\_at

> **finished\_at**: `Date` \| `null`

---

### heartbeat\_at

> **heartbeat\_at**: `Date` \| `null`

---

### id

> **id**: `string`

---

### max\_attempts

> **max\_attempts**: `number`

---

### operation\_id

> **operation\_id**: `string`

---

### original\_request\_id

> **original\_request\_id**: `string`

---

### parent\_job\_id

> **parent\_job\_id**: `string` \| `null`

---

### priority

> **priority**: `number`

---

### request

> **request**: [`JobRequest`](JobRequest.md)

---

### result

> **result**: [`JobResult`](JobResult.md) \| `null`

---

### run\_at

> **run\_at**: `Date`

---

### started\_at

> **started\_at**: `Date` \| `null`

---

### status

> **status**: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`

---

### updated\_at

> **updated\_at**: `Date`

---

### user\_id

> **user\_id**: `string`
