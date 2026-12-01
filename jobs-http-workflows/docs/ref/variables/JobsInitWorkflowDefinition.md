[**@saflib/jobs-http-workflows**](../index.md)

---

# Variable: JobsInitWorkflowDefinition

> `const` **JobsInitWorkflowDefinition**: `WorkflowDefinition`\<`JobsInitInput`, `JobsInitWorkflowContext`\>

Ported from `jobs/jobs-http/workflows/init.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

Jobs are folded into the golden product (`base/product/service/jobs` + concrete
http/monolith wiring). This workflow ensures the jobs package is present
— it does not re-weave parent http/monolith.
