[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: updateInputWorkflowRun

> `const` **updateInputWorkflowRun**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `Date`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: `Record`\<`string`, `unknown`\>; `logs_pruned_at`: `Date` \| `null`; `mode`: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `Date`; `workflow_ref`: `string`; `workflow_source`: `"config"` \| `"code"`; \}, [`WorkflowRunNotFoundError`](../../../../errors/classes/WorkflowRunNotFoundError.md)\>\>

Replaces a run's stored `input` — used by `runCallWorkflowStep` to
refresh a nested child run's input from the parent's freshly-recomputed
`targetInput` when retrying a failed child, instead of resuming it
forever with whatever input it was originally created with (see that
file's comment for why a frozen child input is the wrong default there).

## Parameters

| Parameter | Type                                                                              |
| --------- | --------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                          |
| `params`  | [`UpdateInputWorkflowRunParams`](../type-aliases/UpdateInputWorkflowRunParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `Date`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: `Record`\<`string`, `unknown`\>; `logs_pruned_at`: `Date` \| `null`; `mode`: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `Date`; `workflow_ref`: `string`; `workflow_source`: `"config"` \| `"code"`; \}, [`WorkflowRunNotFoundError`](../../../../errors/classes/WorkflowRunNotFoundError.md)\>\>
