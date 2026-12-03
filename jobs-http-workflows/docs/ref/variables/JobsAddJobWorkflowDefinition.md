[**@saflib/jobs-http-workflows**](../index.md)

---

# Variable: JobsAddJobWorkflowDefinition

> `const` **JobsAddJobWorkflowDefinition**: `WorkflowDefinition`\<`JobsAddJobInput`, `JobsAddJobContext`\>

Ported from `jobs/jobs-http/workflows/add-job.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState. The old final `CommandStepMachine` ran with an
explicit `cwd:` override (`CommandStepInput` has no such field) — ported
as a `cd` step to `jobsDir` right before it instead.
