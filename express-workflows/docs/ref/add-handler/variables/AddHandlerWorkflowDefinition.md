[**@saflib/express-workflows**](../../index.md)

---

# Variable: AddHandlerWorkflowDefinition

> `const` **AddHandlerWorkflowDefinition**: `WorkflowDefinition`\<`AddHandlerInput`, `AddHandlerWorkflowContext`\>

Ported from `express/workflows/add-handler.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState.

The old `makeWorkflowMachine(ServiceAddStoreWorkflowDefinition)` nested
call becomes a `call-workflow` step; its `skipIf: !context.upload`
(and this workflow has no other conditional steps) becomes `stepSkipIf`
— see `new-workflows/lib/conditional-step.ts`.
