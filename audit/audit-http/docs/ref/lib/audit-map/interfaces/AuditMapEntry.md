[**@saflib/audit-http**](../../../index.md)

---

# Interface: AuditMapEntry

How one `METHOD /route` is audited: the event and resource it records, and
when (see `audit/docs/01-overview.md`). Routes not in the map aren't audited.

## Properties

### alsoEmitFor?

> `optional` **alsoEmitFor?**: `string`[]

---

### eventType

> **eventType**: `string`

---

### failClosed?

> `optional` **failClosed?**: `boolean`

When set, handlers must `await appendFailClosedHttpAuditIfRequired(...)` after a
successful mutation and before sending a response whose status is listed in
[failClosedStatusCodes](#failclosedstatuscodes). If audit append fails, the client gets **503** even
if the primary DB mutation already committed.

---

### failClosedStatusCodes?

> `optional` **failClosedStatusCodes?**: `number`[]

HTTP status codes for which the fail-closed append runs. Defaults to **200, 201, 204**
when [failClosed](#failclosed) is true.

---

### machineOnly?

> `optional` **machineOnly?**: `boolean`

Record only when the caller is a machine credential (e.g. an ops token),
not a signed-in person: for reads an admin UI polls, where auditing
every page refresh would bury everything else.

---

### outcomeOverride?

> `optional` **outcomeOverride?**: (`statusCode`) => [`AuditOutcome`](../type-aliases/AuditOutcome.md)

#### Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `statusCode` | `number` |

#### Returns

[`AuditOutcome`](../type-aliases/AuditOutcome.md)

---

### resourceType

> **resourceType**: `string`
