[**@saflib/new-workflows**](../../index.md)

---

# Function: sendFreeformAgentMessage()

> **sendFreeformAgentMessage**(`dbKey`, `runId`, `message`, `options?`): `object`

Runs one agent CLI turn with arbitrary user text — no workflow step row,
no run index advance, no post-step commit. Uses the same run lock as
`advanceRun` so agent/git work stays serialized.

## Parameters

| Parameter            | Type                                                                                       | Description                                                               |
| -------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `dbKey`              | `symbol`                                                                                   | -                                                                         |
| `runId`              | `string`                                                                                   | -                                                                         |
| `message`            | `string`                                                                                   | -                                                                         |
| `options?`           | \{ `workspace?`: [`WorkflowWorkspaceConfig`](../interfaces/WorkflowWorkspaceConfig.md); \} | Run the agent in this workspace clone; see `AdvanceRunOptions.workspace`. |
| `options.workspace?` | [`WorkflowWorkspaceConfig`](../interfaces/WorkflowWorkspaceConfig.md)                      | -                                                                         |

## Returns

`object`

### output

> **output**: `Readable`

### result

> **result**: `Promise`\<[`FreeformAgentMessageResult`](../type-aliases/FreeformAgentMessageResult.md)\>
