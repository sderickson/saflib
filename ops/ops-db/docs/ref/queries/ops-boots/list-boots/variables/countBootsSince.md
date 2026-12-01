[**@saflib/ops-db**](../../../../index.md)

---

# Variable: countBootsSince

> `const` **countBootsSince**: (`dbKey`, `since`) => `Promise`\<[`CountBootsSinceResult`](../type-aliases/CountBootsSinceResult.md)\>

How many processes started since `since` (restarts and deploys).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `since`   | `Date`   |

## Returns

`Promise`\<[`CountBootsSinceResult`](../type-aliases/CountBootsSinceResult.md)\>
