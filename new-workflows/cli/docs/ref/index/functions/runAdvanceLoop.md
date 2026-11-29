[**@saflib/new-workflows-cli**](../../index.md)

---

# Function: runAdvanceLoop()

> **runAdvanceLoop**(`dbKey`, `def`, `runId`): `Promise`\<`StepResult`\>

The loop `advanceRun` intentionally doesn't own: keep calling it as long
as each step succeeds on its own, stopping the moment a step needs an
agent turn from `print` mode, a human action, errors, or the run
finishes. `dry`/`script` mode runs never produce `awaiting_*`, so this
naturally runs them to completion in one call.

## Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `dbKey`   | `symbol`                             |
| `def`     | `WorkflowDefinition`\<`any`, `any`\> |
| `runId`   | `string`                             |

## Returns

`Promise`\<`StepResult`\>
