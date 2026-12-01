[**@saflib/ops-db**](../../../../index.md)

---

# Variable: recordBackupVerification

> `const` **recordBackupVerification**: (`dbKey`, `id`, `ok`, `at`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>

Record a read-back of a stored backup: whether its hash still matched.

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `dbKey`   | `symbol`  |
| `id`      | `string`  |
| `ok`      | `boolean` |
| `at?`     | `Date`    |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>
