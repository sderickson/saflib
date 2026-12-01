[**@saflib/ops-db**](../../../../index.md)

---

# Variable: revokeToken

> `const` **revokeToken**: (`dbKey`, `id`) => `Promise`\<[`RevokeTokenResult`](../type-aliases/RevokeTokenResult.md)\>

Revoke a token by id, and any still-active tokens exchanged from it.
Revocation is permanent.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<[`RevokeTokenResult`](../type-aliases/RevokeTokenResult.md)\>
