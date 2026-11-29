[**@saflib/ops-db**](../../index.md)

---

# Variable: getBackup

> `const` **getBackup**: (`dbKey`, `id`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../classes/OpsBackupNotFoundError.md)\>\>

One backup by id (kept or removed by retention).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../classes/OpsBackupNotFoundError.md)\>\>
