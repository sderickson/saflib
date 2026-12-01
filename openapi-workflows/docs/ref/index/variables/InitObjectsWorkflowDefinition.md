[**@saflib/openapi-workflows**](../../index.md)

---

# Variable: InitObjectsWorkflowDefinition

> `const` **InitObjectsWorkflowDefinition**: `WorkflowDefinition`\<`InitObjectsInput`, `InitObjectsContext`\>

An objects package: OpenAPI schemas (no paths) for shapes more than one
layer needs. Nothing below HTTP imports a spec, so a shape the database
stores and the API returns is defined here once: the DB types its JSON
columns with the generated types, and API specs alias the schemas with
`pkg:` refs.
