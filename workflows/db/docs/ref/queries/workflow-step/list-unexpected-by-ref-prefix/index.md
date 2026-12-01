[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-step/list-unexpected-by-ref-prefix

## Type Aliases

| Type Alias                                                                                                 | Description |
| ---------------------------------------------------------------------------------------------------------- | ----------- |
| [ListUnexpectedByRefPrefixWorkflowStepParams](type-aliases/ListUnexpectedByRefPrefixWorkflowStepParams.md) | -           |
| [UnexpectedFilesStepRow](type-aliases/UnexpectedFilesStepRow.md)                                           | -           |

## Variables

| Variable                                                                                    | Description                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [listUnexpectedByRefPrefixWorkflowStep](variables/listUnexpectedByRefPrefixWorkflowStep.md) | Steps with `unexpected_files`, from the most recent run of each workflow_ref under the prefix. Earlier runs are left out: a re-run replaces what an earlier one did, so its findings no longer apply. |
