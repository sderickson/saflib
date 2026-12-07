[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useWorkflowDriveQuery()

> **useWorkflowDriveQuery**(): `UseQueryReturnType`\<\{ `drive?`: \{ `active`: `boolean`; `last_outcome?`: \{ `message?`: `string`; `run_id`: `string`; `seq`: `number`; `status`: `string`; \}; `mode`: `"stop"` \| `"step"` \| `"workflow"` \| `"plan"`; `run_id`: `string`; `workflow_ref`: `string`; \}; \}, `TanstackError`\>

The server's run driver (see workflows-http's `RunDriver`).

## Returns

`UseQueryReturnType`\<\{ `drive?`: \{ `active`: `boolean`; `last_outcome?`: \{ `message?`: `string`; `run_id`: `string`; `seq`: `number`; `status`: `string`; \}; `mode`: `"stop"` \| `"step"` \| `"workflow"` \| `"plan"`; `run_id`: `string`; `workflow_ref`: `string`; \}; \}, `TanstackError`\>
