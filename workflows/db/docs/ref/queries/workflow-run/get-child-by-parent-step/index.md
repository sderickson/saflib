[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-run/get-child-by-parent-step

## Type Aliases

| Type Alias                                                                                     | Description |
| ---------------------------------------------------------------------------------------------- | ----------- |
| [GetChildByParentStepWorkflowRunParams](type-aliases/GetChildByParentStepWorkflowRunParams.md) | -           |

## Variables

| Variable                                                                        | Description                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [getChildByParentStepWorkflowRun](variables/getChildByParentStepWorkflowRun.md) | `call-workflow` steps use this to find a child run they already created on a prior attempt, so resuming doesn't spawn a second one. "No child yet" is a normal, expected case here — not an error — so this returns a plain nullable result rather than `ReturnsError`. |
