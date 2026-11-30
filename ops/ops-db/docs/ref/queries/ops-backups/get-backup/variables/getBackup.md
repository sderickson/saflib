[**@saflib/ops-db**](../../../../index.md)

---

# Variable: getBackup

> `const` **getBackup**: (`dbKey`, `id`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>

One backup by id (kept or removed by retention).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>
