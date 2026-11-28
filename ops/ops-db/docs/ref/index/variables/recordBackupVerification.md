[**@saflib/ops-db**](../../index.md)

---

# Variable: recordBackupVerification

> `const` **recordBackupVerification**: (`dbKey`, `id`, `ok`, `at`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../classes/OpsBackupNotFoundError.md)\>\>

Record a read-back of a stored backup: whether its hash still matched.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `dbKey`   | `symbol`  |
| `id`      | `string`  |
| `ok`      | `boolean` |
| `at?`     | `Date`    |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../classes/OpsBackupNotFoundError.md)\>\>
