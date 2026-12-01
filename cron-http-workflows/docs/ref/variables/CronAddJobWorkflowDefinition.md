[**@saflib/cron-http-workflows**](../index.md)

---

# Variable: CronAddJobWorkflowDefinition

> `const` **CronAddJobWorkflowDefinition**: `WorkflowDefinition`\<`CronAddJobInput`, `CronAddJobContext`\>

Ported from `cron/cron-http/workflows/add-job.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

The sibling `service/jobs/jobs.ts` trigger map is wired by the agent in
the prompt step (not a skipIf'd copy/update): that package may not exist
yet when this workflow starts, and tying an update step to a conditional
copy races with the agent creating it mid-run.
