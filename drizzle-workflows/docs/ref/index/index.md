[**@saflib/drizzle-workflows**](../index.md)

---

# index

## Variables

| Variable                                                                    | Description                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [default](variables/default.md)                                             | -                                                                                                                                                                                                                                   |
| [DrizzleInitWorkflowDefinition](variables/DrizzleInitWorkflowDefinition.md) | Scaffolds `{product}/{name}/db` from the golden offshoot stub and weaves its schemas into the parent db package (`service/db`): re-exported from the parent's `schema.ts` and added to its dependencies. Run from the product root. |

## References

### AddDrizzleQueryWorkflowDefinition

Re-exports [AddDrizzleQueryWorkflowDefinition](../add-query/variables/AddDrizzleQueryWorkflowDefinition.md)

---

### UpdateSchemaWorkflowDefinition

Re-exports [UpdateSchemaWorkflowDefinition](../update-schema/variables/UpdateSchemaWorkflowDefinition.md)
