[**@saflib/new-workflows**](../../index.md)

---

# Function: advanceRun()

> **advanceRun**(`dbKey`, `def`, `runId`, `options?`): `object`

Runs exactly one step of a run — the only execution entry point lib
exposes. Never loops, never decides whether to keep going; the caller
drains `output` and inspects `result` to decide what to do next.

## Parameters

| Parameter  | Type                                                                        |
| ---------- | --------------------------------------------------------------------------- |
| `dbKey`    | `symbol`                                                                    |
| `def`      | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\> |
| `runId`    | `string`                                                                    |
| `options?` | [`AdvanceRunOptions`](../interfaces/AdvanceRunOptions.md)                   |

## Returns

`object`

### output

> **output**: `Readable`

### result

> **result**: `Promise`\<[`StepResult`](../type-aliases/StepResult.md)\>
