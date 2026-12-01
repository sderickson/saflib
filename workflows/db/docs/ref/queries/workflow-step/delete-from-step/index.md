[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-step/delete-from-step

## Type Aliases

| Type Alias                                                                           | Description |
| ------------------------------------------------------------------------------------ | ----------- |
| [DeleteFromStepWorkflowStepParams](type-aliases/DeleteFromStepWorkflowStepParams.md) | -           |

## Variables

| Variable                                                              | Description                                                                                                                                                                       |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [deleteFromStepWorkflowStep](variables/deleteFromStepWorkflowStep.md) | Invalidates step attempts from `from_step_index` onward so a go-to seek doesn't falsely resume (engine `isResume`) or keep stale later-step artifacts in the `copiedFiles` merge. |
