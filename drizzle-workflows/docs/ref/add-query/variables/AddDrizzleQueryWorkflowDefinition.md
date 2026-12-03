[**@saflib/drizzle-workflows**](../../index.md)

---

# Variable: AddDrizzleQueryWorkflowDefinition

> `const` **AddDrizzleQueryWorkflowDefinition**: `WorkflowDefinition`\<`AddDrizzleQueryInput`, `AddDrizzleQueryContext`\>

Ported from `drizzle/workflows/add-query.ts` — same templates, same
prompts, same step order, running on the new sqlite-backed engine
instead of XState. `input` is now a plain object (per `inputSchema`)
instead of the old `WorkflowArgument[]` array.
