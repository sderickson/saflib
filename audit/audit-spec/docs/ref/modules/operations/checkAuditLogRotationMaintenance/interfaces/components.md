[**@saflib/audit-spec**](../../../../index.md)

---

# Interface: components

## Properties

### headers

> **headers**: `never`

---

### parameters

> **parameters**: `never`

---

### pathItems

> **pathItems**: `never`

---

### requestBodies

> **requestBodies**: `never`

---

### responses

> **responses**: `never`

---

### schemas

> **schemas**: `object`

#### audit-log

> **audit-log**: `object`

##### Description

One row from the append-only audit log (admin API shape).

##### audit-log.actor\_user\_id?

> `optional` **actor\_user\_id?**: `string` \| `null`

##### audit-log.auth\_method?

> `optional` **auth\_method?**: `string` \| `null`

##### audit-log.client\_ip?

> `optional` **client\_ip?**: `string` \| `null`

##### audit-log.details?

> `optional` **details?**: \{\[`key`: `string`\]: `unknown`; \} \| `null`

###### Description

Event-specific JSON payload; shape depends on `source`.

##### audit-log.env

> **env**: `string`

##### audit-log.event\_type

> **event\_type**: `string`

##### audit-log.git\_commit\_root

> **git\_commit\_root**: `string`

##### audit-log.git\_commit\_saflib

> **git\_commit\_saflib**: `string`

##### audit-log.id

> **id**: `string`

##### audit-log.on\_behalf\_of\_user\_id?

> `optional` **on\_behalf\_of\_user\_id?**: `string` \| `null`

##### audit-log.outcome

> **outcome**: `string`

##### audit-log.prev\_hash

> **prev\_hash**: `string`

##### audit-log.request\_id?

> `optional` **request\_id?**: `string` \| `null`

##### audit-log.resource\_id?

> `optional` **resource\_id?**: `string` \| `null`

##### audit-log.resource\_type?

> `optional` **resource\_type?**: `string` \| `null`

##### audit-log.row\_hash

> **row\_hash**: `string`

##### audit-log.schema\_version

> **schema\_version**: `number`

##### audit-log.source

> **source**: `"http"` \| `"cron"` \| `"kratos"` \| `"system"` \| `"webhook"`

##### audit-log.ts

> **ts**: `string`

Format: date-time

#### audit-rotation-status

> **audit-rotation-status**: `object`

##### Description

Outcome of one audit-rotation watchdog check when the active audit DB is empty or the earliest row is within the staleness threshold. Unhealthy (stale) checks do not use this schema — they return HTTP 500.

##### Example

```ts
{
         *       "healthy": true,
         *       "empty": false,
         *       "earliest_at": "2026-08-06T12:00:00.000Z",
         *       "age_ms": 3600000,
         *       "threshold_ms": 93600000
         *     }
```

##### audit-rotation-status.age\_ms

> **age\_ms**: `number` \| `null`

###### Description

Milliseconds between `earliest_at` and the check time. `null` when `empty` is true. Always ≤ `threshold_ms` on a healthy response.

###### Example

```ts
3600000;
```

##### audit-rotation-status.earliest\_at

> **earliest\_at**: `string` \| `null`

Format: date-time

###### Description

ISO 8601 timestamp of the oldest row in the active audit DB (`headAt`). `null` when `empty` is true.

###### Example

```ts
2026-08-06T12:00:00.000Z
```

##### audit-rotation-status.empty

> **empty**: `boolean`

###### Description

`true` when the active audit DB has no rows (nothing to age-check). `false` when at least one row exists and its age is within threshold.

###### Example

```ts
false;
```

##### audit-rotation-status.healthy

> **healthy**: `true`

###### Description

Always `true` on 200. Present so clients can distinguish a successful check without relying solely on HTTP status.

###### Example

```ts
true
@enum {boolean}
```

##### audit-rotation-status.threshold\_ms

> **threshold\_ms**: `number`

###### Description

Staleness threshold in milliseconds (26 hours). An `age_ms` above this value causes the operation to return 500 instead of this body.

###### Example

```ts
93600000;
```

#### audit-seal-http-500

> **audit-seal-http-500**: `object`

##### audit-seal-http-500.error

> **error**: `object`

##### audit-seal-http-500.error.code

> **code**: `"audit_chain_corrupt"` \| `"audit_ship_failed"` \| `"audit_email_failed"` \| `"audit_upload_failed"` \| `"audit_unknown"`

##### audit-seal-http-500.error.message

> **message**: `string`

#### audit-seal-result

> **audit-seal-result**: `object`

##### Description

Outcome of one audit seal pipeline run. On `sealed`, `archive` carries the sealed time range plus chain/upload metadata. On `skipped`, only `status`, `reason`, and `duration_ms` are present.

##### audit-seal-result.archive?

> `optional` **archive?**: `object`

##### audit-seal-result.archive.archive\_key

> **archive\_key**: `string`

###### Description

Remote archive identifier (object path, bucket key, etc.).

##### audit-seal-result.archive.branch\_count?

> `optional` **branch\_count?**: `number`

##### audit-seal-result.archive.filename

> **filename**: `string`

##### audit-seal-result.archive.first\_ts

> **first\_ts**: `string`

Format: date-time

##### audit-seal-result.archive.head\_hash

> **head\_hash**: `string`

##### audit-seal-result.archive.last\_ts

> **last\_ts**: `string`

Format: date-time

##### audit-seal-result.archive.row\_count

> **row\_count**: `number`

##### audit-seal-result.archive.sha256\_hex

> **sha256\_hex**: `string`

##### audit-seal-result.archive.size\_bytes

> **size\_bytes**: `number`

##### audit-seal-result.archive.tail\_hash

> **tail\_hash**: `string`

##### audit-seal-result.duration\_ms

> **duration\_ms**: `number`

##### audit-seal-result.reason?

> `optional` **reason?**: `"empty"` \| `"in_progress"`

##### audit-seal-result.status

> **status**: `"sealed"` \| `"skipped"`

#### AuditLog

> **AuditLog**: `object`

##### AuditLog.actor\_user\_id?

> `optional` **actor\_user\_id?**: `string` \| `null`

##### AuditLog.auth\_method?

> `optional` **auth\_method?**: `string` \| `null`

##### AuditLog.client\_ip?

> `optional` **client\_ip?**: `string` \| `null`

##### AuditLog.details?

> `optional` **details?**: \{\[`key`: `string`\]: `unknown`; \} \| `null`

###### Description

Event-specific JSON payload; shape depends on `source`.

##### AuditLog.env

> **env**: `string`

##### AuditLog.event\_type

> **event\_type**: `string`

##### AuditLog.git\_commit\_root

> **git\_commit\_root**: `string`

##### AuditLog.git\_commit\_saflib

> **git\_commit\_saflib**: `string`

##### AuditLog.id

> **id**: `string`

##### AuditLog.on\_behalf\_of\_user\_id?

> `optional` **on\_behalf\_of\_user\_id?**: `string` \| `null`

##### AuditLog.outcome

> **outcome**: `string`

##### AuditLog.prev\_hash

> **prev\_hash**: `string`

##### AuditLog.request\_id?

> `optional` **request\_id?**: `string` \| `null`

##### AuditLog.resource\_id?

> `optional` **resource\_id?**: `string` \| `null`

##### AuditLog.resource\_type?

> `optional` **resource\_type?**: `string` \| `null`

##### AuditLog.row\_hash

> **row\_hash**: `string`

##### AuditLog.schema\_version

> **schema\_version**: `number`

##### AuditLog.source

> **source**: `"http"` \| `"cron"` \| `"kratos"` \| `"system"` \| `"webhook"`

##### AuditLog.ts

> **ts**: `string`

Format: date-time

#### AuditRotationStatus

> **AuditRotationStatus**: `object`

##### AuditRotationStatus.age\_ms

> **age\_ms**: `number` \| `null`

###### Description

Milliseconds between `earliest_at` and the check time. `null` when `empty` is true. Always ≤ `threshold_ms` on a healthy response.

###### Example

```ts
3600000;
```

##### AuditRotationStatus.earliest\_at

> **earliest\_at**: `string` \| `null`

Format: date-time

###### Description

ISO 8601 timestamp of the oldest row in the active audit DB (`headAt`). `null` when `empty` is true.

###### Example

```ts
2026-08-06T12:00:00.000Z
```

##### AuditRotationStatus.empty

> **empty**: `boolean`

###### Description

`true` when the active audit DB has no rows (nothing to age-check). `false` when at least one row exists and its age is within threshold.

###### Example

```ts
false;
```

##### AuditRotationStatus.healthy

> **healthy**: `true`

###### Description

Always `true` on 200. Present so clients can distinguish a successful check without relying solely on HTTP status.

###### Example

```ts
true
@enum {boolean}
```

##### AuditRotationStatus.threshold\_ms

> **threshold\_ms**: `number`

###### Description

Staleness threshold in milliseconds (26 hours). An `age_ms` above this value causes the operation to return 500 instead of this body.

###### Example

```ts
93600000;
```

#### AuditSealResult

> **AuditSealResult**: `object`

##### AuditSealResult.archive?

> `optional` **archive?**: `object`

##### AuditSealResult.archive.archive\_key

> **archive\_key**: `string`

###### Description

Remote archive identifier (object path, bucket key, etc.).

##### AuditSealResult.archive.branch\_count?

> `optional` **branch\_count?**: `number`

##### AuditSealResult.archive.filename

> **filename**: `string`

##### AuditSealResult.archive.first\_ts

> **first\_ts**: `string`

Format: date-time

##### AuditSealResult.archive.head\_hash

> **head\_hash**: `string`

##### AuditSealResult.archive.last\_ts

> **last\_ts**: `string`

Format: date-time

##### AuditSealResult.archive.row\_count

> **row\_count**: `number`

##### AuditSealResult.archive.sha256\_hex

> **sha256\_hex**: `string`

##### AuditSealResult.archive.size\_bytes

> **size\_bytes**: `number`

##### AuditSealResult.archive.tail\_hash

> **tail\_hash**: `string`

##### AuditSealResult.duration\_ms

> **duration\_ms**: `number`

##### AuditSealResult.reason?

> `optional` **reason?**: `"empty"` \| `"in_progress"`

##### AuditSealResult.status

> **status**: `"sealed"` \| `"skipped"`

#### error

> **error**: `object`

##### error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### Error

> **Error**: `object`

##### Error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### Error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### seal-audit-log-response

> **seal-audit-log-response**: `object`

##### seal-audit-log-response.audit\_seal\_result

> **audit\_seal\_result**: `object`

##### seal-audit-log-response.audit\_seal\_result.archive?

> `optional` **archive?**: `object`

##### seal-audit-log-response.audit\_seal\_result.archive.archive\_key

> **archive\_key**: `string`

###### Description

Remote archive identifier (object path, bucket key, etc.).

##### seal-audit-log-response.audit\_seal\_result.archive.branch\_count?

> `optional` **branch\_count?**: `number`

##### seal-audit-log-response.audit\_seal\_result.archive.filename

> **filename**: `string`

##### seal-audit-log-response.audit\_seal\_result.archive.first\_ts

> **first\_ts**: `string`

Format: date-time

##### seal-audit-log-response.audit\_seal\_result.archive.head\_hash

> **head\_hash**: `string`

##### seal-audit-log-response.audit\_seal\_result.archive.last\_ts

> **last\_ts**: `string`

Format: date-time

##### seal-audit-log-response.audit\_seal\_result.archive.row\_count

> **row\_count**: `number`

##### seal-audit-log-response.audit\_seal\_result.archive.sha256\_hex

> **sha256\_hex**: `string`

##### seal-audit-log-response.audit\_seal\_result.archive.size\_bytes

> **size\_bytes**: `number`

##### seal-audit-log-response.audit\_seal\_result.archive.tail\_hash

> **tail\_hash**: `string`

##### seal-audit-log-response.audit\_seal\_result.duration\_ms

> **duration\_ms**: `number`

##### seal-audit-log-response.audit\_seal\_result.reason?

> `optional` **reason?**: `"empty"` \| `"in_progress"`

##### seal-audit-log-response.audit\_seal\_result.status

> **status**: `"sealed"` \| `"skipped"`
