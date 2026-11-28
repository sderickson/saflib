[**@saflib/audit-db**](../../index.md)

---

# Type Alias: AuditRowContent

> **AuditRowContent** = `object`

Strict-column payload used for hash-chain canonicalization (excludes `prev_hash` and
`row_hash`, which are not part of the chained content blob).

## Properties

### actor\_user\_id

> **actor\_user\_id**: `string` \| `null`

---

### auth\_method

> **auth\_method**: `string` \| `null`

---

### client\_ip

> **client\_ip**: `string` \| `null`

---

### details

> **details**: [`AuditEventDetails`](../../schemas/audit-event/type-aliases/AuditEventDetails.md) \| `null`

---

### env

> **env**: `string`

---

### event\_type

> **event\_type**: `string`

---

### git\_commit\_root

> **git\_commit\_root**: `string`

---

### git\_commit\_saflib

> **git\_commit\_saflib**: `string`

---

### id

> **id**: `string`

---

### on\_behalf\_of\_user\_id

> **on\_behalf\_of\_user\_id**: `string` \| `null`

---

### outcome

> **outcome**: `string`

---

### request\_id

> **request\_id**: `string` \| `null`

---

### resource\_id

> **resource\_id**: `string` \| `null`

---

### resource\_type

> **resource\_type**: `string` \| `null`

---

### schema\_version

> **schema\_version**: `number`

---

### source

> **source**: [`AuditSource`](../../schemas/audit-event/type-aliases/AuditSource.md)

---

### ts

> **ts**: `number`
