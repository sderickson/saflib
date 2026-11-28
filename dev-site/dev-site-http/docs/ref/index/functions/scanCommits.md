[**@saflib/dev-site-http**](../../index.md)

---

# Function: scanCommits()

> **scanCommits**(`dbKey`, `options`): `Promise`\<`ReturnsError`\<[`ScanResult`](../interfaces/ScanResult.md), `GitCommandError`\>\>

Ingest mainline commits newest-first (tip first), plus divergent feature-branch
tips when `limit` is unset. Or analyze a single [ScanOptions.commit\_hash](../interfaces/ScanOptions.md#commit_hash).

## Parameters

| Parameter | Type                                          |
| --------- | --------------------------------------------- |
| `dbKey`   | `symbol`                                      |
| `options` | [`ScanOptions`](../interfaces/ScanOptions.md) |

## Returns

`Promise`\<`ReturnsError`\<[`ScanResult`](../interfaces/ScanResult.md), `GitCommandError`\>\>
