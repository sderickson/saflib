[**@saflib/workflows-sdk**](../../index.md)

---

# runs/logs

## Type Aliases

| Type Alias                                                   | Description                                                                                           |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| [LogAnchor](type-aliases/LogAnchor.md)                       | Where an anchored (non-live) logs window starts: a step's first row, or a specific row.               |
| [LogPageParam](type-aliases/LogPageParam.md)                 | Cursor for one logs page. `undefined` is the live tip, or the anchor when one is selected.            |
| [WorkflowLogEntry](type-aliases/WorkflowLogEntry.md)         | -                                                                                                     |
| [WorkflowRunLogsPage](type-aliases/WorkflowRunLogsPage.md)   | -                                                                                                     |
| [WorkflowRunLogsQuery](type-aliases/WorkflowRunLogsQuery.md) | A run's logs, a page at a time (see [useWorkflowRunLogsQuery](functions/useWorkflowRunLogsQuery.md)). |

## Functions

| Function                                                        | Description                                                                                                                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [flattenRunLogPages](functions/flattenRunLogPages.md)           | API pages are newest-first; reverse each page then reverse page order so the UI can render chronologically (oldest → newest, top → bottom).                                   |
| [useWorkflowRunLogsQuery](functions/useWorkflowRunLogsQuery.md) | A run's logs, newest page first: the live tip, or the window starting at `anchor`. Older pages load with `fetchNextPage`, newer ones (after a jump) with `fetchPreviousPage`. |
