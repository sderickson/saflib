[**@saflib/new-workflows**](../../index.md)

---

# Function: buildStepTree()

> **buildStepTree**(`dbKey`, `rootRunId`, `registry`, `opts?`): `Promise`\<[`StepTreeNode`](../interfaces/StepTreeNode.md)[]\>

Indented tree of every step under a root run, including nested
`call-workflow` definitions (even before a child run exists). Shared by
the CLI listing, HTTP step-tree route, and the RunView modal.

## Parameters

| Parameter   | Type                                                                          |
| ----------- | ----------------------------------------------------------------------------- |
| `dbKey`     | `symbol`                                                                      |
| `rootRunId` | `string`                                                                      |
| `registry`  | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\>[] |
| `opts?`     | \{ `cwd?`: `string`; \}                                                       |
| `opts.cwd?` | `string`                                                                      |

## Returns

`Promise`\<[`StepTreeNode`](../interfaces/StepTreeNode.md)[]\>
