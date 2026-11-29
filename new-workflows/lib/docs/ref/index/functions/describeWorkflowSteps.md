[**@saflib/new-workflows**](../../index.md)

---

# Function: describeWorkflowSteps()

> **describeWorkflowSteps**(`definition`): [`WorkflowRunStepDescription`](../interfaces/WorkflowRunStepDescription.md)[]

Best-effort label per step, for an outline/sidebar view (http's
`getWorkflowRunSteps` route). Calls each step's `input()` with an empty
`{}` context — safe for config-defined workflows (whose `input`
closures ignore `ctx.context` and just echo the config step's own
fields) but not guaranteed for code workflows that read real context
fields built up over prior steps, so any throw just falls back to the
bare `kind` rather than failing the whole list.

## Parameters

| Parameter    | Type                                                                        |
| ------------ | --------------------------------------------------------------------------- |
| `definition` | [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`any`, `any`\> |

## Returns

[`WorkflowRunStepDescription`](../interfaces/WorkflowRunStepDescription.md)[]
