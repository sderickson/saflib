[**@saflib/audit-db**](../../index.md)

---

# Function: withAuditWriteLock()

> **withAuditWriteLock**\<`T`\>(`dbKey`, `fn`): `Promise`\<`T`\>

Exclusive filesystem lock shared by every process that mutates the active audit
chain (appends, rotation clear). Complements SQLite `BEGIN IMMEDIATE` when
multiple product service processes share one on-disk audit DB.

Skipped for in-memory SQLite (tests and single-process isolation) so appends
stay on the same tick as `res.on("finish")` handlers.

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                          |
| --------- | ----------------------------- |
| `dbKey`   | `symbol`                      |
| `fn`      | () => `T` \| `Promise`\<`T`\> |

## Returns

`Promise`\<`T`\>
