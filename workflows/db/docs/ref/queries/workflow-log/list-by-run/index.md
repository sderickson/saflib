[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-log/list-by-run

## Type Aliases

| Type Alias                                                               | Description                                                                                                                                                                                        |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ListByRunWorkflowLogParams](type-aliases/ListByRunWorkflowLogParams.md) | -                                                                                                                                                                                                  |
| [ListByRunWorkflowLogResult](type-aliases/ListByRunWorkflowLogResult.md) | -                                                                                                                                                                                                  |
| [WorkflowLogRow](type-aliases/WorkflowLogRow.md)                         | A log row plus its insertion sequence (SQLite `rowid`). `created_at` is only second-precision, so many rows share a timestamp — `seq` is the one total order, and the only safe pagination cursor. |

## Variables

| Variable                                                  | Description |
| --------------------------------------------------------- | ----------- |
| [listByRunWorkflowLog](variables/listByRunWorkflowLog.md) | -           |
