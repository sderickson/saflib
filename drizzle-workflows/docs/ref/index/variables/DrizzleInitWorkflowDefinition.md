[**@saflib/drizzle-workflows**](../../index.md)

---

# Variable: DrizzleInitWorkflowDefinition

> `const` **DrizzleInitWorkflowDefinition**: `WorkflowDefinition`\<`DrizzleInitInput`, `OffshootInitContext`\>

Scaffolds `{product}/{name}/db` from the golden offshoot stub and weaves
its schemas into the parent db package (`service/db`): re-exported from
the parent's `schema.ts` and added to its dependencies. Run from the
product root.
