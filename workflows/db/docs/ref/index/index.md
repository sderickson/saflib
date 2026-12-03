[**@saflib/workflows-db**](../index.md)

---

# index

## Interfaces

| Interface                                                              | Description                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [WorkflowAgentTurnEntity](interfaces/WorkflowAgentTurnEntity.md)       | One agent CLI invocation (`runAgentTurn`) — written for every turn, including TODO-retry turns inside one `update` step and freeform messages. The audit trail for "why was this run slow / expensive" and "were sessions actually reused": logs only hold what the agent _said_, this holds what each turn _cost_.                |
| [WorkflowAgentTurnRawEntity](interfaces/WorkflowAgentTurnRawEntity.md) | The agent CLI's raw stdout for one `workflow_agent_turn`, exactly as printed (NDJSON for both claude and cursor). Kept for debugging the adapters' parsing — cursor's `stream-json` shape isn't documented. Capped per turn: it keeps the first and last chunk of output, and `omitted_chars` counts what was cut from the middle. |
| [WorkflowConfigEntity](interfaces/WorkflowConfigEntity.md)             | -                                                                                                                                                                                                                                                                                                                                  |
| [WorkflowLogEntity](interfaces/WorkflowLogEntity.md)                   | -                                                                                                                                                                                                                                                                                                                                  |
| [WorkflowRunEntity](interfaces/WorkflowRunEntity.md)                   | -                                                                                                                                                                                                                                                                                                                                  |
| [WorkflowStepEntity](interfaces/WorkflowStepEntity.md)                 | -                                                                                                                                                                                                                                                                                                                                  |

## Type Aliases

| Type Alias                                                                       | Description                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [DbKey](type-aliases/DbKey.md)                                                   | A symbol returned when connecting to the database. This key should be provided to any queries used by the consumer of the package. This is the only way a database consumer may interact with the database. |
| [WorkflowAgentTurnCliTest](type-aliases/WorkflowAgentTurnCliTest.md)             | -                                                                                                                                                                                                           |
| [WorkflowAgentTurnEntityTest](type-aliases/WorkflowAgentTurnEntityTest.md)       | -                                                                                                                                                                                                           |
| [WorkflowAgentTurnRawEntityTest](type-aliases/WorkflowAgentTurnRawEntityTest.md) | -                                                                                                                                                                                                           |
| [WorkflowAgentTurnStatus](type-aliases/WorkflowAgentTurnStatus.md)               | -                                                                                                                                                                                                           |
| [WorkflowConfigBody](type-aliases/WorkflowConfigBody.md)                         | -                                                                                                                                                                                                           |
| [WorkflowConfigEntityTest](type-aliases/WorkflowConfigEntityTest.md)             | -                                                                                                                                                                                                           |
| [WorkflowLogChannel](type-aliases/WorkflowLogChannel.md)                         | -                                                                                                                                                                                                           |
| [WorkflowLogChannelTest](type-aliases/WorkflowLogChannelTest.md)                 | -                                                                                                                                                                                                           |
| [WorkflowLogEntityTest](type-aliases/WorkflowLogEntityTest.md)                   | -                                                                                                                                                                                                           |
| [WorkflowLogLevel](type-aliases/WorkflowLogLevel.md)                             | -                                                                                                                                                                                                           |
| [WorkflowLogLevelTest](type-aliases/WorkflowLogLevelTest.md)                     | -                                                                                                                                                                                                           |
| [WorkflowRunAgentConfig](type-aliases/WorkflowRunAgentConfig.md)                 | -                                                                                                                                                                                                           |
| [WorkflowRunEntityTest](type-aliases/WorkflowRunEntityTest.md)                   | -                                                                                                                                                                                                           |
| [WorkflowRunMode](type-aliases/WorkflowRunMode.md)                               | -                                                                                                                                                                                                           |
| [WorkflowRunModeTest](type-aliases/WorkflowRunModeTest.md)                       | -                                                                                                                                                                                                           |
| [WorkflowRunStatus](type-aliases/WorkflowRunStatus.md)                           | -                                                                                                                                                                                                           |
| [WorkflowRunStatusTest](type-aliases/WorkflowRunStatusTest.md)                   | -                                                                                                                                                                                                           |
| [WorkflowSource](type-aliases/WorkflowSource.md)                                 | -                                                                                                                                                                                                           |
| [WorkflowStepEntityTest](type-aliases/WorkflowStepEntityTest.md)                 | -                                                                                                                                                                                                           |
| [WorkflowStepStatus](type-aliases/WorkflowStepStatus.md)                         | -                                                                                                                                                                                                           |
| [WorkflowStepStatusTest](type-aliases/WorkflowStepStatusTest.md)                 | -                                                                                                                                                                                                           |

## Variables

| Variable                                                            | Description |
| ------------------------------------------------------------------- | ----------- |
| [workflowAgentTurnRawTable](variables/workflowAgentTurnRawTable.md) | -           |
| [workflowAgentTurnTable](variables/workflowAgentTurnTable.md)       | -           |
| [workflowConfigTable](variables/workflowConfigTable.md)             | -           |
| [workflowLogTable](variables/workflowLogTable.md)                   | -           |
| [workflowRunTable](variables/workflowRunTable.md)                   | -           |
| [workflowsDb](variables/workflowsDb.md)                             | -           |
| [workflowStepTable](variables/workflowStepTable.md)                 | -           |

## References

### appendWorkflowLog

Re-exports [appendWorkflowLog](../queries/workflow-log/append/variables/appendWorkflowLog.md)

---

### createWorkflowAgentTurn

Re-exports [createWorkflowAgentTurn](../queries/workflow-agent-turn/create/variables/createWorkflowAgentTurn.md)

---

### createWorkflowAgentTurnRaw

Re-exports [createWorkflowAgentTurnRaw](../queries/workflow-agent-turn-raw/create/variables/createWorkflowAgentTurnRaw.md)

---

### createWorkflowConfig

Re-exports [createWorkflowConfig](../queries/workflow-config/create/variables/createWorkflowConfig.md)

---

### createWorkflowRun

Re-exports [createWorkflowRun](../queries/workflow-run/create/variables/createWorkflowRun.md)

---

### createWorkflowStep

Re-exports [createWorkflowStep](../queries/workflow-step/create/variables/createWorkflowStep.md)

---

### deleteFromStepWorkflowStep

Re-exports [deleteFromStepWorkflowStep](../queries/workflow-step/delete-from-step/variables/deleteFromStepWorkflowStep.md)

---

### getByIdWorkflowConfig

Re-exports [getByIdWorkflowConfig](../queries/workflow-config/get-by-id/variables/getByIdWorkflowConfig.md)

---

### getByIdWorkflowRun

Re-exports [getByIdWorkflowRun](../queries/workflow-run/get-by-id/variables/getByIdWorkflowRun.md)

---

### getByTurnIdWorkflowAgentTurnRaw

Re-exports [getByTurnIdWorkflowAgentTurnRaw](../queries/workflow-agent-turn-raw/get-by-turn-id/variables/getByTurnIdWorkflowAgentTurnRaw.md)

---

### getChildByParentStepWorkflowRun

Re-exports [getChildByParentStepWorkflowRun](../queries/workflow-run/get-child-by-parent-step/variables/getChildByParentStepWorkflowRun.md)

---

### listByRunStepWorkflowAgentTurn

Re-exports [listByRunStepWorkflowAgentTurn](../queries/workflow-agent-turn/list-by-run-step/variables/listByRunStepWorkflowAgentTurn.md)

---

### listByRunWorkflowLog

Re-exports [listByRunWorkflowLog](../queries/workflow-log/list-by-run/variables/listByRunWorkflowLog.md)

---

### listByRunWorkflowStep

Re-exports [listByRunWorkflowStep](../queries/workflow-step/list-by-run/variables/listByRunWorkflowStep.md)

---

### listBySessionRunWorkflowAgentTurn

Re-exports [listBySessionRunWorkflowAgentTurn](../queries/workflow-agent-turn/list-by-session-run/variables/listBySessionRunWorkflowAgentTurn.md)

---

### listByWorkflowRefWorkflowRun

Re-exports [listByWorkflowRefWorkflowRun](../queries/workflow-run/list-by-workflow-ref/variables/listByWorkflowRefWorkflowRun.md)

---

### listDirectMessagesWorkflowLog

Re-exports [listDirectMessagesWorkflowLog](../queries/workflow-log/list-direct-messages/variables/listDirectMessagesWorkflowLog.md)

---

### listUnexpectedByRefPrefixWorkflowStep

Re-exports [listUnexpectedByRefPrefixWorkflowStep](../queries/workflow-step/list-unexpected-by-ref-prefix/variables/listUnexpectedByRefPrefixWorkflowStep.md)

---

### listWorkflowConfig

Re-exports [listWorkflowConfig](../queries/workflow-config/list/variables/listWorkflowConfig.md)

---

### pruneHistoryWorkflowRun

Re-exports [pruneHistoryWorkflowRun](../queries/workflow-run/prune-history/variables/pruneHistoryWorkflowRun.md)

---

### PruneHistoryWorkflowRunParams

Re-exports [PruneHistoryWorkflowRunParams](../queries/workflow-run/prune-history/type-aliases/PruneHistoryWorkflowRunParams.md)

---

### PruneHistoryWorkflowRunResult

Re-exports [PruneHistoryWorkflowRunResult](../queries/workflow-run/prune-history/type-aliases/PruneHistoryWorkflowRunResult.md)

---

### UnexpectedFilesStepRow

Re-exports [UnexpectedFilesStepRow](../queries/workflow-step/list-unexpected-by-ref-prefix/type-aliases/UnexpectedFilesStepRow.md)

---

### updateAgentConfigWorkflowRun

Re-exports [updateAgentConfigWorkflowRun](../queries/workflow-run/update-agent-config/variables/updateAgentConfigWorkflowRun.md)

---

### updateInputWorkflowRun

Re-exports [updateInputWorkflowRun](../queries/workflow-run/update-input/variables/updateInputWorkflowRun.md)

---

### updateResultWorkflowStep

Re-exports [updateResultWorkflowStep](../queries/workflow-step/update-result/variables/updateResultWorkflowStep.md)

---

### updateStatusAndStepWorkflowRun

Re-exports [updateStatusAndStepWorkflowRun](../queries/workflow-run/update-status-and-step/variables/updateStatusAndStepWorkflowRun.md)

---

### vacuumIfMostlyFreeWorkflowDb

Re-exports [vacuumIfMostlyFreeWorkflowDb](../queries/workflow-run/prune-history/variables/vacuumIfMostlyFreeWorkflowDb.md)

---

### WorkflowConfigNotFoundError

Re-exports [WorkflowConfigNotFoundError](../errors/classes/WorkflowConfigNotFoundError.md)

---

### WorkflowLogRow

Re-exports [WorkflowLogRow](../queries/workflow-log/list-by-run/type-aliases/WorkflowLogRow.md)

---

### WorkflowRunNotFoundError

Re-exports [WorkflowRunNotFoundError](../errors/classes/WorkflowRunNotFoundError.md)

---

### WorkflowsDatabaseError

Re-exports [WorkflowsDatabaseError](../errors/classes/WorkflowsDatabaseError.md)

---

### WorkflowStepNotFoundError

Re-exports [WorkflowStepNotFoundError](../errors/classes/WorkflowStepNotFoundError.md)
