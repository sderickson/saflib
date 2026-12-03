[**@saflib/cron-http-workflows**](../index.md)

---

# Variable: CronInitWorkflowDefinition

> `const` **CronInitWorkflowDefinition**: `WorkflowDefinition`\<`CronInitInput`, `CronInitWorkflowContext`\>

Ported from `cron/cron-http/workflows/init.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

Cron is folded into the golden product (`base/product/service/cron` + concrete
http/monolith wiring). This workflow ensures the cron package is present
— it does not re-weave parent http/monolith.
