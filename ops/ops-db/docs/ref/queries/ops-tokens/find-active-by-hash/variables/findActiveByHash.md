[**@saflib/ops-db**](../../../../index.md)

---

# Variable: findActiveByHash

> `const` **findActiveByHash**: (`dbKey`, `tokenHash`) => `Promise`\<[`FindActiveByHashResult`](../type-aliases/FindActiveByHashResult.md)\>

The token with this hash, if it is neither revoked nor expired.

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `dbKey`     | `symbol` |
| `tokenHash` | `string` |

## Returns

`Promise`\<[`FindActiveByHashResult`](../type-aliases/FindActiveByHashResult.md)\>
