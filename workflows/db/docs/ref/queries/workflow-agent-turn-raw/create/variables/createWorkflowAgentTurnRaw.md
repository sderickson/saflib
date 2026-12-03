[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: createWorkflowAgentTurnRaw

> `const` **createWorkflowAgentTurnRaw**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `created_at`: `Date`; `omitted_chars`: `number`; `output`: `string`; `turn_id`: `string`; \}, `never`\>\>

Stores one turn's raw CLI output — see `WorkflowAgentTurnRawEntity`.

## Parameters

| Parameter              | Type                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `dbKey`                | `symbol`                                                                                        |
| `params`               | \{ `created_at`: `Date`; `omitted_chars`: `number`; `output`: `string`; `turn_id`: `string`; \} |
| `params.created_at`    | `Date`                                                                                          |
| `params.omitted_chars` | `number`                                                                                        |
| `params.output`        | `string`                                                                                        |
| `params.turn_id`       | `string`                                                                                        |

## Returns

`Promise`\<`ReturnsError`\<\{ `created_at`: `Date`; `omitted_chars`: `number`; `output`: `string`; `turn_id`: `string`; \}, `never`\>\>
