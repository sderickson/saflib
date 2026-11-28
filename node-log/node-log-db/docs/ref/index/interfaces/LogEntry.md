[**@saflib/node-log-db**](../../index.md)

---

# Interface: LogEntry

One persisted log line, already redacted. `message` and `fields` can still
contain text that originated outside the app (paths, error messages), so
readers must treat them as untrusted.

Full-text search uses the `log_entries_fts` FTS5 table, kept in sync by
triggers (see the custom migration).

## Properties

### context\_id

> **context\_id**: `string` \| `null`

Request id, job id, cron tick id or process id, per `context_kind`.

---

### context\_kind

> **context\_kind**: `string` \| `null`

What the line belongs to; see [logContextKinds](../variables/logContextKinds.md).

---

### event

> **event**: `string` \| `null`

The product event's name when this line is one (`analytics.capture`);
null for ordinary log lines. Kept longer than other lines.

---

### fields

> **fields**: `Record`\<`string`, `unknown`\> \| `null`

---

### id

> **id**: `number`

---

### level

> **level**: `string`

---

### level\_num

> **level\_num**: `number`

---

### message

> **message**: `string`

---

### operation\_name

> **operation\_name**: `string` \| `null`

---

### redactions

> **redactions**: `number`

How many values were masked in this line.

---

### request\_id

> **request\_id**: `string` \| `null`

---

### service\_name

> **service\_name**: `string` \| `null`

---

### subsystem\_name

> **subsystem\_name**: `string` \| `null`

---

### template\_hash

> **template\_hash**: `string`

---

### ts

> **ts**: `Date`

---

### user\_id

> **user\_id**: `string` \| `null`

Pseudonymous user id (an identifier, never an email or name).
