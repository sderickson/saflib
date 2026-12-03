[**@saflib/service-workflows**](../index.md)

---

# ~~Variable: InitCommonWorkflowDefinition~~

> `const` **InitCommonWorkflowDefinition**: `WorkflowDefinition`\<`InitCommonInput`, `InitCommonWorkflowContext`\>

Ported from `service/workflows/init-common.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

## Deprecated

Prefer product/init (copies base service/common) and domain
offshoot init workflows. Offshoots reuse the parent common package.
