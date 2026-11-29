[**@saflib/new-workflows**](../../index.md)

---

# Variable: runCallWorkflowStep

> `const` **runCallWorkflowStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`CallWorkflowStepInput`](../interfaces/CallWorkflowStepInput.md)\>

Calls another workflow as a nested child run, blocking this step until
it completes. Available to both code- and config-defined workflows
(the old engine's `makeWorkflowMachine(OtherWorkflowDefinition)`
nesting, as a normal step instead of a workflow-definition-level
concept). See spec.md's "nested calls as child runs" design.

Transparent to the caller: the child's `awaiting_prompt`/`awaiting_user`
outcome is returned as-is, so a caller driving only the _root_ run via
`advanceRun` never needs to know a nested call happened — the bubbled
status/prompt is exactly what it would see for a non-nested step.
