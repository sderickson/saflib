[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: updateAgentConfigWorkflowRun

> `const` **updateAgentConfigWorkflowRun**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<\{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `Date`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: `Record`\<`string`, `unknown`\>; `logs_pruned_at`: `Date` \| `null`; `mode`: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `Date`; `workflow_ref`: `string`; `workflow_source`: `"config"` \| `"code"`; \}, [`WorkflowRunNotFoundError`](../../../../errors/classes/WorkflowRunNotFoundError.md)\>\>

Replaces a run's `agent_config` — used by `runAgentTurn` to save the
session id an agent turn reported, so the run's next turn `--resume`s
it instead of starting a cold session.

## Parameters

| Parameter | Type                                                                                          |
| --------- | --------------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                      |
| `params`  | [`UpdateAgentConfigWorkflowRunParams`](../type-aliases/UpdateAgentConfigWorkflowRunParams.md) |

## Returns

`Promise`\<`ReturnsError`\<\{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `Date`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: `Record`\<`string`, `unknown`\>; `logs_pruned_at`: `Date` \| `null`; `mode`: `"dry"` \| `"script"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `Date`; `workflow_ref`: `string`; `workflow_source`: `"config"` \| `"code"`; \}, [`WorkflowRunNotFoundError`](../../../../errors/classes/WorkflowRunNotFoundError.md)\>\>
