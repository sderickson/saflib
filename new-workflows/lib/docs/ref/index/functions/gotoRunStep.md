[**@saflib/new-workflows**](../../index.md)

---

# Function: gotoRunStep()

> **gotoRunStep**(`dbKey`, `rootRunId`, `path`, `registry`, `opts?`): `Promise`\<[`GotoRunStepResult`](../interfaces/GotoRunStepResult.md)\>

Seek the root run (and nested children along `path`) so the next
`advance` resumes at that step. Invalidates leaf step attempts from the
target index onward so retries aren't false resumes.

## Parameters

| Parameter   | Type                                                                          |
| ----------- | ----------------------------------------------------------------------------- |
| `dbKey`     | `symbol`                                                                      |
| `rootRunId` | `string`                                                                      |
| `path`      | `number`[]                                                                    |
| `registry`  | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\>[] |
| `opts?`     | \{ `cwd?`: `string`; \}                                                       |
| `opts.cwd?` | `string`                                                                      |

## Returns

`Promise`\<[`GotoRunStepResult`](../interfaces/GotoRunStepResult.md)\>
