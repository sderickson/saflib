[**@saflib/ops-db**](../../../../index.md)

---

# Variable: listBackups

> `const` **listBackups**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md)[], `never`\>\>

Kept backups started since `since` (default: all), newest first, at most `limit` (default 1000).

## Parameters

| Parameter       | Type                                        |
| --------------- | ------------------------------------------- |
| `dbKey`         | `symbol`                                    |
| `params?`       | \{ `limit?`: `number`; `since?`: `Date`; \} |
| `params.limit?` | `number`                                    |
| `params.since?` | `Date`                                      |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md)[], `never`\>\>
