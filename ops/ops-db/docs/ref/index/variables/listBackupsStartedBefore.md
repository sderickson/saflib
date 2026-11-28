[**@saflib/ops-db**](../../index.md)

---

# Variable: listBackupsStartedBefore

> `const` **listBackupsStartedBefore**: (`dbKey`, `before`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md)[], `never`\>\>

Kept backups started before `before` (retention candidates).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `before`  | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md)[], `never`\>\>
