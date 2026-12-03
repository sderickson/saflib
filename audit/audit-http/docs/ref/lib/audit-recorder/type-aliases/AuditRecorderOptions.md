[**@saflib/audit-http**](../../../index.md)

---

# Type Alias: AuditRecorderOptions

> **AuditRecorderOptions** = `object`

## Properties

### auditMap

> **auditMap**: `Readonly`\<`Record`\<`string`, [`AuditMapEntry`](../../audit-map/interfaces/AuditMapEntry.md)\>\>

---

### getAuditDbKey

> **getAuditDbKey**: () => `DbKey` \| `undefined`

#### Returns

`DbKey` \| `undefined`

---

### resolveMachineActor?

> `optional` **resolveMachineActor?**: (`res`) => [`AuditMachineActor`](AuditMachineActor.md) \| `undefined`

Attribute requests without a user session to a machine credential (read
from what its security resolver left on `res.locals`). Consulted only
when there is no `auth.userId`.

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `res`     | `Response` |

#### Returns

[`AuditMachineActor`](AuditMachineActor.md) \| `undefined`
