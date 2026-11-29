[**@saflib/ops-http**](../../index.md)

---

# Function: runBackupsCli()

> **runBackupsCli**(`argv`, `deps`): `Promise`\<`number`\>

The `backups` command products ship in their ops package (run inside the
app image, where the backups store's credentials and data volumes are).
Returns the exit code.

## Parameters

| Parameter    | Type                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------- |
| `argv`       | `string`[]                                                                                  |
| `deps`       | \{ `dbKey`: `symbol`; `out?`: (`line`) => `void`; `store`: `ObjectStore` \| `undefined`; \} |
| `deps.dbKey` | `symbol`                                                                                    |
| `deps.out?`  | (`line`) => `void`                                                                          |
| `deps.store` | `ObjectStore` \| `undefined`                                                                |

## Returns

`Promise`\<`number`\>
