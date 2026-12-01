[**@saflib/ops-db**](../../../../index.md)

---

# Variable: ackBackup

> `const` **ackBackup**: (`dbKey`, `id`, `params`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md) \| [`OpsBackupNotAcknowledgeableError`](../../../../index/classes/OpsBackupNotAcknowledgeableError.md)\>\>

Mark a failed or suspicious backup as expected: a suspicious one then
counts as passed, and a failure stops counting as a problem. Acknowledging
again updates who, when and the note.

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `dbKey`   | `symbol`                                              |
| `id`      | `string`                                              |
| `params`  | [`AckBackupParams`](../interfaces/AckBackupParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md) \| [`OpsBackupNotAcknowledgeableError`](../../../../index/classes/OpsBackupNotAcknowledgeableError.md)\>\>
