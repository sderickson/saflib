[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-run/prune-history

## Type Aliases

| Type Alias                                                                     | Description |
| ------------------------------------------------------------------------------ | ----------- |
| [PruneHistoryWorkflowRunParams](type-aliases/PruneHistoryWorkflowRunParams.md) | -           |
| [PruneHistoryWorkflowRunResult](type-aliases/PruneHistoryWorkflowRunResult.md) | -           |

## Variables

| Variable                                                                  | Description                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [pruneHistoryWorkflowRun](variables/pruneHistoryWorkflowRun.md)           | Ages out the heavy rows of old runs and keeps the small ones: runs, steps, and agent turns stay indefinitely (commit trailers and `workflow_step.commit_hash` point at them, and they hold the cost history); `workflow_agent_turn_raw` and `workflow_log` rows go. |
| [vacuumIfMostlyFreeWorkflowDb](variables/vacuumIfMostlyFreeWorkflowDb.md) | Shrinks the database file once enough of it is free pages. Deleted rows only free pages for sqlite to reuse; the file never gets smaller without a VACUUM, which rewrites the whole file and blocks while it does — so only when it's worth it.                     |
