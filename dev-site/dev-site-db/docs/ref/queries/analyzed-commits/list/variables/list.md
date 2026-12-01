[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: list

> `const` **list**: (`dbKey`, `params`) => `Promise`\<[`ListResult`](../type-aliases/ListResult.md)\>

Paginated analyzed commits, newest-first by `authored_at` then `hash`.
Cursor is the hash of the last item from the previous page.

## Parameters

| Parameter | Type                                        |
| --------- | ------------------------------------------- |
| `dbKey`   | `symbol`                                    |
| `params?` | [`ListParams`](../interfaces/ListParams.md) |

## Returns

`Promise`\<[`ListResult`](../type-aliases/ListResult.md)\>
