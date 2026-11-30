[**@saflib/ops-db**](../../../../index.md)

---

# Variable: findActiveGraphKey

> `const` **findActiveGraphKey**: (`dbKey`, `id`) => `Promise`\<`ReturnsError`\<[`OpsGraphKey`](../../../../index/interfaces/OpsGraphKey.md) \| `undefined`, `never`\>\>

An active key by id, for verifying a link; undefined if unknown or revoked.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsGraphKey`](../../../../index/interfaces/OpsGraphKey.md) \| `undefined`, `never`\>\>
