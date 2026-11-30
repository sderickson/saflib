[**@saflib/ops-db**](../../../../index.md)

---

# Variable: finishBackup

> `const` **finishBackup**: (`dbKey`, `id`, `fields`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>

Record how a claimed backup ended.

## Parameters

| Parameter | Type                                                                                                                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                                                                                                                                               |
| `id`      | `string`                                                                                                                                                                                                               |
| `fields`  | `Pick`\<`Partial`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md)\>, `"size_bytes"` \| `"raw_bytes"` \| `"sha256"` \| `"object_key"` \| `"migration"` \| `"stats"` \| `"problems"` \| `"error"`\> & `object` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupNotFoundError`](../../../../index/classes/OpsBackupNotFoundError.md)\>\>
