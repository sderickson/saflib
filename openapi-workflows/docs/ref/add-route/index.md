[**@saflib/openapi-workflows**](../index.md)

---

# add-route

## Variables

| Variable                                                                      | Description                                                                                                                                              |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [OpenApiRouteWorkflowDefinition](variables/OpenApiRouteWorkflowDefinition.md) | Ported from `openapi/workflows/add-route.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState. |

## Functions

| Function                                            | Description                                                                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| [mergeOpenApiRoute](functions/mergeOpenApiRoute.md) | Merges duplicate path keys in the route-paths workflow area (same URL, different methods) after CopyStep upserts a new path block from the stub. |

## References

### default

Renames and re-exports [OpenApiRouteWorkflowDefinition](variables/OpenApiRouteWorkflowDefinition.md)
