[**@saflib/node**](../../index.md)

---

# Function: observeDbQuery()

> **observeDbQuery**(`seconds`, `outcome`): `void`

Record one database query's duration (`db_query_duration_seconds`), by
service and outcome (`ok` / `error`). `@saflib/drizzle`'s `queryWrapper`
calls this for every wrapped query.

## Parameters

| Parameter | Type                |
| --------- | ------------------- |
| `seconds` | `number`            |
| `outcome` | `"error"` \| `"ok"` |

## Returns

`void`
