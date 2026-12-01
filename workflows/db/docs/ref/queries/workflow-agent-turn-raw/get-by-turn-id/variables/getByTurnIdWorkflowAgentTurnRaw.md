[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: getByTurnIdWorkflowAgentTurnRaw

> `const` **getByTurnIdWorkflowAgentTurnRaw**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `created_at`: `Date`; `omitted_chars`: `number`; `output`: `string`; `turn_id`: `string`; \} \| `undefined`, `never`\>\>

One turn's raw CLI output, or undefined if none was stored.

## Parameters

| Parameter        | Type                       |
| ---------------- | -------------------------- |
| `dbKey`          | `symbol`                   |
| `params`         | \{ `turn_id`: `string`; \} |
| `params.turn_id` | `string`                   |

## Returns

`Promise`\<`ReturnsError`\<\{ `created_at`: `Date`; `omitted_chars`: `number`; `output`: `string`; `turn_id`: `string`; \} \| `undefined`, `never`\>\>
