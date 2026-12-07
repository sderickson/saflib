[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useWorkflowRunQuery()

> **useWorkflowRunQuery**(`runId`): `UseQueryReturnType`\<\{ `run`: \{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `string`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: \{\[`key`: `string`\]: `unknown`; \}; `is_advancing`: `boolean`; `logs_pruned_at`: `string` \| `null`; `mode`: `"script"` \| `"dry"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `string`; `was_cancelled`: `boolean`; `workflow_ref`: `string`; `workflow_source`: `"code"` \| `"config"`; \}; \}, `TanstackError`\>

## Parameters

| Parameter | Type                                          |
| --------- | --------------------------------------------- |
| `runId`   | `MaybeRefOrGetter`\<`string` \| `undefined`\> |

## Returns

`UseQueryReturnType`\<\{ `run`: \{ `agent_config`: \{ `cli`: `"cursor-agent"` \| `"claude-agent"` \| `"mock-agent"`; `sessionId?`: `string`; \} \| `null`; `base_commit_hash`: `string` \| `null`; `completion_hash`: `string` \| `null`; `created_at`: `string`; `current_step_index`: `number`; `cwd`: `string`; `id`: `string`; `input`: \{\[`key`: `string`\]: `unknown`; \}; `is_advancing`: `boolean`; `logs_pruned_at`: `string` \| `null`; `mode`: `"script"` \| `"dry"` \| `"print"` \| `"run"` \| `"checklist"`; `parent_run_id`: `string` \| `null`; `parent_step_index`: `number` \| `null`; `skip_todos`: `boolean`; `status`: `"pending"` \| `"running"` \| `"awaiting_prompt"` \| `"awaiting_user"` \| `"done"` \| `"failed"`; `updated_at`: `string`; `was_cancelled`: `boolean`; `workflow_ref`: `string`; `workflow_source`: `"code"` \| `"config"`; \}; \}, `TanstackError`\>
