[**@saflib/ops-db**](../../../../index.md)

---

# Variable: getLatestInspectedBackup

> `const` **getLatestInspectedBackup**: (`dbKey`, `database`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md) \| `undefined`, `never`\>\>

The newest kept backup of `database` that was inspected (`ok` or
`suspicious`, with stats): what a new backup's size is compared with, so a
real change is flagged once rather than on every backup after it.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `database` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md) \| `undefined`, `never`\>\>
