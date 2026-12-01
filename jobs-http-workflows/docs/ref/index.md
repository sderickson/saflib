**@saflib/jobs-http-workflows**

---

# @saflib/jobs-http-workflows

## Variables

| Variable                                                                  | Description                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [default](variables/default.md)                                           | -                                                                                                                                                                                                                                                                                                                                          |
| [JobsAddJobWorkflowDefinition](variables/JobsAddJobWorkflowDefinition.md) | Ported from `jobs/jobs-http/workflows/add-job.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState. The old final `CommandStepMachine` ran with an explicit `cwd:` override (`CommandStepInput` has no such field) — ported as a `cd` step to `jobsDir` right before it instead. |
| [JobsInitWorkflowDefinition](variables/JobsInitWorkflowDefinition.md)     | Ported from `jobs/jobs-http/workflows/init.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState.                                                                                                                                                                                 |
