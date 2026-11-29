[**@saflib/node-log-db**](../../index.md)

---

# Variable: countActiveUsers

> `const` **countActiveUsers**: (`dbKey`, `since`) => `Promise`\<[`CountActiveUsersResult`](../type-aliases/CountActiveUsersResult.md)\>

Distinct signed-in users with a persisted log line since `since`: a rough
"is anyone using it" count (users whose requests logged nothing at info or
above aren't counted).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `since`   | `Date`   |

## Returns

`Promise`\<[`CountActiveUsersResult`](../type-aliases/CountActiveUsersResult.md)\>
