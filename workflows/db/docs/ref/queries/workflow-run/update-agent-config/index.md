[**@saflib/workflows-db**](../../../index.md)

---

# queries/workflow-run/update-agent-config

## Type Aliases

| Type Alias                                                                               | Description |
| ---------------------------------------------------------------------------------------- | ----------- |
| [UpdateAgentConfigWorkflowRunError](type-aliases/UpdateAgentConfigWorkflowRunError.md)   | -           |
| [UpdateAgentConfigWorkflowRunParams](type-aliases/UpdateAgentConfigWorkflowRunParams.md) | -           |

## Variables

| Variable                                                                  | Description                                                                                                                                                                       |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [updateAgentConfigWorkflowRun](variables/updateAgentConfigWorkflowRun.md) | Replaces a run's `agent_config` — used by `runAgentTurn` to save the session id an agent turn reported, so the run's next turn `--resume`s it instead of starting a cold session. |
