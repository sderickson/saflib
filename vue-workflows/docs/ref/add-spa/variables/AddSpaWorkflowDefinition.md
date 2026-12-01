[**@saflib/vue-workflows**](../../index.md)

---

# Variable: AddSpaWorkflowDefinition

> `const` **AddSpaWorkflowDefinition**: `WorkflowDefinition`\<`AddSpaInput`, `AddSpaWorkflowContext`\>

Ported from `vue/workflows/add-spa.ts` — same templates, same prompts,
same step order, running on the new sqlite-backed engine instead of
XState. Several sequential `copy` steps touch different destinations
(SPA package dir, dev Caddy config, deploy Caddy config) rather than a
single copy step — that was already the old file's own shape, not a
new pattern introduced by this port. The deploy-guarded copy step's
old `skipIf` becomes `stepSkipIf`.
