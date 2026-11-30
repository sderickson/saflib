[**@saflib/ops-db**](../../../../index.md)

---

# Variable: markBackupsDeleted

> `const` **markBackupsDeleted**: (`dbKey`, `ids`, `at`) => `Promise`\<`ReturnsError`\<`number`, `never`\>\>

Mark backups as removed by retention (their stored objects deleted). Returns how many were marked.

## Parameters

| Parameter | Type       |
| --------- | ---------- |
| `dbKey`   | `symbol`   |
| `ids`     | `string`[] |
| `at?`     | `Date`     |

## Returns

`Promise`\<`ReturnsError`\<`number`, `never`\>\>
