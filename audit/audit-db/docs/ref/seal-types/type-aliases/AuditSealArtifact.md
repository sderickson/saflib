[**@saflib/audit-db**](../../index.md)

---

# Type Alias: AuditSealArtifact

> **AuditSealArtifact** = `object`

Compressed sealed artifact ready for host upload and off-system reporting.

## Properties

### branch\_count?

> `optional` **branch\_count?**: `number`

---

### compressed

> **compressed**: `Buffer`

---

### filename

> **filename**: `string`

---

### first\_ts

> **first\_ts**: `string`

---

### head\_hash

> **head\_hash**: `string`

---

### last\_ts

> **last\_ts**: `string`

---

### local\_path

> **local\_path**: `string`

Path to the `.zst` bytes (staging until ship succeeds).

---

### row\_count

> **row\_count**: `number`

---

### sha256\_hex

> **sha256\_hex**: `string`

---

### suggested\_archive\_key

> **suggested\_archive\_key**: `string`

Default object key/path suggestion (host may ignore).

---

### tail\_hash

> **tail\_hash**: `string`
