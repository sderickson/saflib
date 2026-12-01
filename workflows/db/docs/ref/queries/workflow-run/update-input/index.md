[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-run/update-input

## Type Aliases

| Type Alias                                                                   | Description |
| ---------------------------------------------------------------------------- | ----------- |
| [UpdateInputWorkflowRunError](type-aliases/UpdateInputWorkflowRunError.md)   | -           |
| [UpdateInputWorkflowRunParams](type-aliases/UpdateInputWorkflowRunParams.md) | -           |

## Variables

| Variable                                                      | Description                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [updateInputWorkflowRun](variables/updateInputWorkflowRun.md) | Replaces a run's stored `input` — used by `runCallWorkflowStep` to refresh a nested child run's input from the parent's freshly-recomputed `targetInput` when retrying a failed child, instead of resuming it forever with whatever input it was originally created with (see that file's comment for why a frozen child input is the wrong default there). |
