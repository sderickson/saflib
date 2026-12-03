[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: createWorkflowStep

> `const` **createWorkflowStep**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `checkpoint_tree`: `string` \| `null`; `commit_hash`: `string` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date` \| `null`; `id`: `string`; `kind`: `string`; `label`: `string` \| `null`; `result`: `Record`\<`string`, `unknown`\> \| `null`; `run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"`; `step_index`: `number`; `unexpected_files`: `string`[] \| `null`; \}, `never`\>\>

Inserts a `running` row for a single step attempt.

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                  |
| `params`  | [`CreateWorkflowStepParams`](../type-aliases/CreateWorkflowStepParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `checkpoint_tree`: `string` \| `null`; `commit_hash`: `string` \| `null`; `error`: `string` \| `null`; `finished_at`: `Date` \| `null`; `id`: `string`; `kind`: `string`; `label`: `string` \| `null`; `result`: `Record`\<`string`, `unknown`\> \| `null`; `run_id`: `string`; `started_at`: `Date`; `status`: `"success"` \| `"error"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"`; `step_index`: `number`; `unexpected_files`: `string`[] \| `null`; \}, `never`\>\>
