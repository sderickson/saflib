[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: appendWorkflowLog

> `const` **appendWorkflowLog**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `channel`: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`; `content`: `string`; `created_at`: `Date`; `id`: `string`; `level`: `"error"` \| `"info"` \| `"warn"`; `run_id`: `string`; `source_run_id`: `string` \| `null`; `source_step_index`: `number` \| `null`; `step_index`: `number` \| `null`; \}, `never`\>\>

## Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                |
| `params`  | [`AppendWorkflowLogParams`](../type-aliases/AppendWorkflowLogParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `channel`: `"terminal"` \| `"agent"` \| `"tool"` \| `"agent-input"`; `content`: `string`; `created_at`: `Date`; `id`: `string`; `level`: `"error"` \| `"info"` \| `"warn"`; `run_id`: `string`; `source_run_id`: `string` \| `null`; `source_step_index`: `number` \| `null`; `step_index`: `number` \| `null`; \}, `never`\>\>
