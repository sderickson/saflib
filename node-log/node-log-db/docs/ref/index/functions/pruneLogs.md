[**@saflib/node-log-db**](../../index.md)

---

# Function: pruneLogs()

> **pruneLogs**(`dbKey`, `options?`): [`PruneResult`](../interfaces/PruneResult.md)

Apply age and size limits. Synchronous; deletes in batches.

## Parameters

| Parameter  | Type                                                    |
| ---------- | ------------------------------------------------------- |
| `dbKey`    | `symbol`                                                |
| `options?` | [`RetentionOptions`](../interfaces/RetentionOptions.md) |

## Returns

[`PruneResult`](../interfaces/PruneResult.md)
