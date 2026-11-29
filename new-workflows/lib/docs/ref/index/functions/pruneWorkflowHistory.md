[**@saflib/new-workflows**](../../index.md)

---

# Function: pruneWorkflowHistory()

> **pruneWorkflowHistory**(`dbKey`, `options?`): `Promise`\<[`PruneWorkflowHistoryResult`](../interfaces/PruneWorkflowHistoryResult.md)\>

Deletes raw agent output and logs of finished runs once they're old
(see `pruneHistoryWorkflowRun` for what's kept), then shrinks the file
if that freed enough of it. Safe to call any time, and repeatedly.

## Parameters

| Parameter  | Type                                                                          |
| ---------- | ----------------------------------------------------------------------------- |
| `dbKey`    | `symbol`                                                                      |
| `options?` | [`PruneWorkflowHistoryOptions`](../interfaces/PruneWorkflowHistoryOptions.md) |

## Returns

`Promise`\<[`PruneWorkflowHistoryResult`](../interfaces/PruneWorkflowHistoryResult.md)\>
