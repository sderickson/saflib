[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: pruneHistoryWorkflowRun

> `const` **pruneHistoryWorkflowRun**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`PruneHistoryWorkflowRunResult`](../type-aliases/PruneHistoryWorkflowRunResult.md), `never`\>\>

Ages out the heavy rows of old runs and keeps the small ones: runs,
steps, and agent turns stay indefinitely (commit trailers and
`workflow_step.commit_hash` point at them, and they hold the cost
history); `workflow_agent_turn_raw` and `workflow_log` rows go.

Works on whole `call-workflow` trees, picked by their root: logs are
filed under the root, and a nested run means nothing without it. Only
`done` and `failed` roots are eligible; anything running or waiting on
a person is left alone however old it is.

## Parameters

| Parameter | Type                                                                                |
| --------- | ----------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                            |
| `params`  | [`PruneHistoryWorkflowRunParams`](../type-aliases/PruneHistoryWorkflowRunParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`PruneHistoryWorkflowRunResult`](../type-aliases/PruneHistoryWorkflowRunResult.md), `never`\>\>
