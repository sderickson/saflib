[**@saflib/ops-db**](../../../../index.md)

---

# Variable: claimBackup

> `const` **claimBackup**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupAlreadyClaimedError`](../../../../index/classes/OpsBackupAlreadyClaimedError.md)\>\>

Claim a backup: insert a `running` row for `claimKey`. Each key is claimed
once, so when two processes (blue/green) race, one gets
OpsBackupAlreadyClaimedError and skips it.

## Parameters

| Parameter            | Type                                                                                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dbKey`              | `symbol`                                                                                                                                                                |
| `params`             | \{ `claimKey`: `string`; `database`: `string`; `now?`: `Date`; `sourcePath?`: `string` \| `null`; `tag`: `"daily"` \| `"deploy"` \| `"pre-migration"` \| `"manual"`; \} |
| `params.claimKey`    | `string`                                                                                                                                                                |
| `params.database`    | `string`                                                                                                                                                                |
| `params.now?`        | `Date`                                                                                                                                                                  |
| `params.sourcePath?` | `string` \| `null`                                                                                                                                                      |
| `params.tag`         | `"daily"` \| `"deploy"` \| `"pre-migration"` \| `"manual"`                                                                                                              |

## Returns

`Promise`\<`ReturnsError`\<[`OpsBackup`](../../../../index/interfaces/OpsBackup.md), [`OpsBackupAlreadyClaimedError`](../../../../index/classes/OpsBackupAlreadyClaimedError.md)\>\>
