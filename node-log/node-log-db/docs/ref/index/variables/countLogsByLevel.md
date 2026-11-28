[**@saflib/node-log-db**](../../index.md)

---

# Variable: countLogsByLevel

> `const` **countLogsByLevel**: (`dbKey`, `since`) => `Promise`\<[`CountLogsByLevelResult`](../type-aliases/CountLogsByLevelResult.md)\>

Lines per level since `since`, e.g. `{ error: 3, warn: 12, info: 900 }`.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `since`   | `Date`   |

## Returns

`Promise`\<[`CountLogsByLevelResult`](../type-aliases/CountLogsByLevelResult.md)\>
