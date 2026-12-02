[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: updateResultWorkflowStep

> `const` **updateResultWorkflowStep**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `checkpoint_tree`: `string` \| `null`; `commit_hash`: `string` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date` \| `null`; `id`: `string`; `kind`: `string`; `label`: `string` \| `null`; `result`: `Record`\<`string`, `unknown`\> \| `null`; `run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"`; `step_index`: `number`; `unexpected_files`: `string`[] \| `null`; \}, [`WorkflowStepNotFoundError`](../../../../errors/classes/WorkflowStepNotFoundError.md)\>\>

## Parameters

| Parameter | Type                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                              |
| `params`  | [`UpdateResultWorkflowStepParams`](../type-aliases/UpdateResultWorkflowStepParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `checkpoint_tree`: `string` \| `null`; `commit_hash`: `string` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date` \| `null`; `id`: `string`; `kind`: `string`; `label`: `string` \| `null`; `result`: `Record`\<`string`, `unknown`\> \| `null`; `run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"`; `step_index`: `number`; `unexpected_files`: `string`[] \| `null`; \}, [`WorkflowStepNotFoundError`](../../../../errors/classes/WorkflowStepNotFoundError.md)\>\>
