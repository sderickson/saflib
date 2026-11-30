[**@saflib/ops-db**](../../../../index.md)

---

# Variable: failStaleBackups

> `const` **failStaleBackups**: (`dbKey`, `startedBefore`, `now`) => `Promise`\<`ReturnsError`\<`number`, `never`\>\>

Backups left `running` by a process that died mid-way: marked failed so
they don't look in progress forever. Returns how many.

## Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `dbKey`         | `symbol` |
| `startedBefore` | `Date`   |
| `now?`          | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<`number`, `never`\>\>
