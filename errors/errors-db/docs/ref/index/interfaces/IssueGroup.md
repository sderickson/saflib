[**@saflib/errors-db**](../../index.md)

---

# Interface: IssueGroup

## Properties

### count

> **count**: `number`

---

### fingerprint

> **fingerprint**: `string`

---

### first\_seen

> **first\_seen**: `Date`

---

### first\_seen\_version

> **first\_seen\_version**: `string` \| `null`

---

### id

> **id**: `string`

---

### ignored\_until

> **ignored\_until**: `Date` \| `null`

---

### kind

> **kind**: `string`

---

### last\_seen

> **last\_seen**: `Date`

---

### last\_seen\_version

> **last\_seen\_version**: `string` \| `null`

---

### level

> **level**: `"warn"` \| `"error"` \| `"fatal"`

---

### operation\_name

> **operation\_name**: `string` \| `null`

---

### resolved\_in\_version

> **resolved\_in\_version**: `string` \| `null`

---

### service\_name

> **service\_name**: `string` \| `null`

---

### status

> **status**: `"open"` \| `"resolved"` \| `"ignored"` \| `"regressed"`

---

### status\_changed\_at

> **status\_changed\_at**: `Date` \| `null`

---

### status\_changed\_by

> **status\_changed\_by**: `string` \| `null`

`ops_token:<id>`, a user id, or `system` (regressions, expiring ignores).

---

### status\_note

> **status\_note**: `string` \| `null`

---

### title

> **title**: `string`

First line of the first occurrence's message, redacted. Untrusted.
