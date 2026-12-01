[**@saflib/vue-workflows**](../../index.md)

---

# Variable: AddSpaViewWorkflowDefinition

> `const` **AddSpaViewWorkflowDefinition**: `WorkflowDefinition`\<`AddViewInput`, `AddViewWorkflowContext`\>

Ported from `vue/workflows/add-view.ts` — same templates, same prompts,
same step order, running on the new sqlite-backed engine instead of
XState.

The old copy step read `context.templateFiles` (the workflow-definition-
level map exposed on the built context) to conditionally drop the
`router` entry for dialogs — the new engine's `context: C` has no such
field, so the template file map is built inline in the `copy` step's own
`input()` builder instead, with the same conditional `delete`.
