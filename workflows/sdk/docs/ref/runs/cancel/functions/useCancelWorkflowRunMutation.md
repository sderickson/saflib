[**@saflib/workflows-sdk**](../../../index.md)

---

# Function: useCancelWorkflowRunMutation()

> **useCancelWorkflowRunMutation**(): `UseMutationReturnType`\<\{ `cancelled`: `boolean`; \}, `TanstackError`, `string`, `unknown`, `MutationResult`\<\{ `cancelled`: `boolean`; \}, `TanstackError`, `string`, `unknown`\>\>

Stops the agent subprocess (if any) currently running for a run — the
in-flight `advance` request this races against resolves on its own once
the killed process exits (see `claude-agent.ts`); this call doesn't wait
for that, it only asks the process to stop.

## Returns

`UseMutationReturnType`\<\{ `cancelled`: `boolean`; \}, `TanstackError`, `string`, `unknown`, `MutationResult`\<\{ `cancelled`: `boolean`; \}, `TanstackError`, `string`, `unknown`\>\>
