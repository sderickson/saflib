[**@saflib/audit-db**](../../index.md)

---

# Interface: AuditSealResult

## Properties

### archive?

> `optional` **archive?**: `object`

#### archive\_key

> **archive\_key**: `string`

Remote archive key returned by [ShipSealedArchiveCallback](../type-aliases/ShipSealedArchiveCallback.md).

#### branch\_count?

> `optional` **branch\_count?**: `number`

#### filename

> **filename**: `string`

#### first\_ts

> **first\_ts**: `string`

#### head\_hash

> **head\_hash**: `string`

#### last\_ts

> **last\_ts**: `string`

#### row\_count

> **row\_count**: `number`

#### sha256\_hex

> **sha256\_hex**: `string`

#### size\_bytes

> **size\_bytes**: `number`

#### tail\_hash

> **tail\_hash**: `string`

---

### duration\_ms

> **duration\_ms**: `number`

---

### reason?

> `optional` **reason?**: `"empty"` \| `"in_progress"`

---

### status

> **status**: `"sealed"` \| `"skipped"`
