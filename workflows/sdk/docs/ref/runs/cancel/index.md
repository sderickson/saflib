[**@saflib/workflows-sdk**](../../index.md)

---

# runs/cancel

## Functions

| Function                                                                  | Description                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [useCancelWorkflowRunMutation](functions/useCancelWorkflowRunMutation.md) | Stops the agent subprocess (if any) currently running for a run — the in-flight `advance` request this races against resolves on its own once the killed process exits (see `claude-agent.ts`); this call doesn't wait for that, it only asks the process to stop. |
