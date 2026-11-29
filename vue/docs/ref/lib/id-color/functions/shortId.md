[**@saflib/vue**](../../../index.md)

---

# Function: shortId()

> **shortId**(`id`, `prefix?`): `string`

Short, readable form of an id: a type prefix and its first four characters,
e.g. `r·7f3a`. Ids with an existing `kind:` prefix (like `ops_token:abc`)
use the part after it.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `id`      | `string` |
| `prefix?` | `string` |

## Returns

`string`
