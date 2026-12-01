[**@saflib/ops-db**](../../../../index.md)

---

# Variable: touchLastUsed

> `const` **touchLastUsed**: (`dbKey`, `id`) => `Promise`\<[`TouchLastUsedResult`](../type-aliases/TouchLastUsedResult.md)\>

Record that a token was used, throttled to [LAST\_USED\_RESOLUTION\_MS](LAST_USED_RESOLUTION_MS.md).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<[`TouchLastUsedResult`](../type-aliases/TouchLastUsedResult.md)\>
