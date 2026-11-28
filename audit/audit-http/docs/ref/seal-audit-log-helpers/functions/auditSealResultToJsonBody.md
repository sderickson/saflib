[**@saflib/audit-http**](../../index.md)

---

# Function: auditSealResultToJsonBody()

> **auditSealResultToJsonBody**(`result`): `object`

Wrap an already snake_case AuditSealResult for the seal HTTP response.

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `result`  | `AuditSealResult` |

## Returns

`object`

### audit\_seal\_result

> **audit\_seal\_result**: `object`

#### audit\_seal\_result.archive?

> `optional` **archive?**: `object`

#### audit\_seal\_result.archive.archive\_key

> **archive\_key**: `string`

##### Description

Remote archive identifier (object path, bucket key, etc.).

#### audit\_seal\_result.archive.branch\_count?

> `optional` **branch\_count?**: `number`

#### audit\_seal\_result.archive.filename

> **filename**: `string`

#### audit\_seal\_result.archive.first\_ts

> **first\_ts**: `string`

Format: date-time

#### audit\_seal\_result.archive.head\_hash

> **head\_hash**: `string`

#### audit\_seal\_result.archive.last\_ts

> **last\_ts**: `string`

Format: date-time

#### audit\_seal\_result.archive.row\_count

> **row\_count**: `number`

#### audit\_seal\_result.archive.sha256\_hex

> **sha256\_hex**: `string`

#### audit\_seal\_result.archive.size\_bytes

> **size\_bytes**: `number`

#### audit\_seal\_result.archive.tail\_hash

> **tail\_hash**: `string`

#### audit\_seal\_result.duration\_ms

> **duration\_ms**: `number`

#### audit\_seal\_result.reason?

> `optional` **reason?**: `"empty"` \| `"in_progress"`

#### audit\_seal\_result.status

> **status**: `"sealed"` \| `"skipped"`
