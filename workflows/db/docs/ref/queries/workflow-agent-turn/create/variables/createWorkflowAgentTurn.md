[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: createWorkflowAgentTurn

> `const` **createWorkflowAgentTurn**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `api_duration_ms`: `number` \| `null`; `cache_creation_input_tokens`: `number` \| `null`; `cache_read_input_tokens`: `number` \| `null`; `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `cost_usd`: `number` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date`; `id`: `string`; `input_tokens`: `number` \| `null`; `model`: `string` \| `null`; `num_turns`: `number` \| `null`; `output_tokens`: `number` \| `null`; `prompt_chars`: `number`; `result_subtype`: `string` \| `null`; `resumed_session_id`: `string` \| `null`; `run_id`: `string`; `session_id`: `string` \| `null`; `session_run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"cancelled"`; `step_index`: `number` \| `null`; \}, `never`\>\>

Records one finished agent CLI invocation — see `WorkflowAgentTurnEntity`.

## Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                            |
| `params`  | [`CreateWorkflowAgentTurnParams`](../type-aliases/CreateWorkflowAgentTurnParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `api_duration_ms`: `number` \| `null`; `cache_creation_input_tokens`: `number` \| `null`; `cache_read_input_tokens`: `number` \| `null`; `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `cost_usd`: `number` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date`; `id`: `string`; `input_tokens`: `number` \| `null`; `model`: `string` \| `null`; `num_turns`: `number` \| `null`; `output_tokens`: `number` \| `null`; `prompt_chars`: `number`; `result_subtype`: `string` \| `null`; `resumed_session_id`: `string` \| `null`; `run_id`: `string`; `session_id`: `string` \| `null`; `session_run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"cancelled"`; `step_index`: `number` \| `null`; \}, `never`\>\>
