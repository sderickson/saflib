[**@saflib/openapi-workflows**](../index.md)

---

# index

## Variables

| Variable                                                                    | Description                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [default](variables/default.md)                                             | -                                                                                                                                                                                                                                                                                                          |
| [InitObjectsWorkflowDefinition](variables/InitObjectsWorkflowDefinition.md) | An objects package: OpenAPI schemas (no paths) for shapes more than one layer needs. Nothing below HTTP imports a spec, so a shape the database stores and the API returns is defined here once: the DB types its JSON columns with the generated types, and API specs alias the schemas with `pkg:` refs. |
| [OpenapiInitWorkflowDefinition](variables/OpenapiInitWorkflowDefinition.md) | Scaffolds `{product}/{name}/spec` and its sibling `{product}/{name}/test` factories package from the golden offshoot stubs, then generates the spec. Run from the product root.                                                                                                                            |

## References

### AddEventWorkflowDefinition

Re-exports [AddEventWorkflowDefinition](../add-event/variables/AddEventWorkflowDefinition.md)

---

### OpenApiRouteWorkflowDefinition

Re-exports [OpenApiRouteWorkflowDefinition](../add-route/variables/OpenApiRouteWorkflowDefinition.md)

---

### OpenApiSchemaWorkflowDefinition

Re-exports [OpenApiSchemaWorkflowDefinition](../add-schema/variables/OpenApiSchemaWorkflowDefinition.md)
