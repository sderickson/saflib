[**@saflib/audit-db**](../../index.md)

---

# Type Alias: SealAuditDbOptions

> **SealAuditDbOptions** = `object`

## Properties

### assertSealConfigured?

> `optional` **assertSealConfigured?**: () => `void` \| `Promise`\<`void`\>

Throw to abort before work begins (e.g. missing digest recipient).

#### Returns

`void` \| `Promise`\<`void`\>

---

### auditDbKey

> **auditDbKey**: `DbKey`

---

### dataRoot

> **dataRoot**: `string`

---

### localRetentionDays?

> `optional` **localRetentionDays?**: `number`

---

### shipSealedArchive

> **shipSealedArchive**: [`ShipSealedArchiveCallback`](ShipSealedArchiveCallback.md)
