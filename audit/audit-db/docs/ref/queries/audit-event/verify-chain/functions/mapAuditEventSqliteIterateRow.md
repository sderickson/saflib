[**@saflib/audit-db**](../../../../index.md)

---

# Function: mapAuditEventSqliteIterateRow()

> **mapAuditEventSqliteIterateRow**(`raw`): `object`

Maps a better-sqlite3 `iterate()` row (driver shapes) into `AuditEventEntity`.
Exported for focused unit tests (driver may return JSON as string or parsed object).

## Parameters

| Parameter | Type                            |
| --------- | ------------------------------- |
| `raw`     | `Record`\<`string`, `unknown`\> |

## Returns

`object`

### actor\_user\_id

> **actor\_user\_id**: `string` \| `null`

### auth\_method

> **auth\_method**: `string` \| `null`

### client\_ip

> **client\_ip**: `string` \| `null`

### details

> **details**: [`AuditEventDetails`](../../../../schemas/audit-event/type-aliases/AuditEventDetails.md) \| `null`

### env

> **env**: `string`

### event\_type

> **event\_type**: `string`

### git\_commit\_root

> **git\_commit\_root**: `string`

### git\_commit\_saflib

> **git\_commit\_saflib**: `string`

### id

> **id**: `string`

### on\_behalf\_of\_user\_id

> **on\_behalf\_of\_user\_id**: `string` \| `null`

### outcome

> **outcome**: `string`

### prev\_hash

> **prev\_hash**: `string`

### request\_id

> **request\_id**: `string` \| `null`

### resource\_id

> **resource\_id**: `string` \| `null`

### resource\_type

> **resource\_type**: `string` \| `null`

### row\_hash

> **row\_hash**: `string`

### schema\_version

> **schema\_version**: `number`

### source

> **source**: `"http"` \| `"cron"` \| `"kratos"` \| `"system"` \| `"webhook"`

### ts

> **ts**: `Date`
