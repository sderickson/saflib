[**@saflib/openapi**](../index.md)

---

# operation-tags-files

## Type Aliases

| Type Alias                                                       | Description |
| ---------------------------------------------------------------- | ----------- |
| [OpenApiAccessViolation](type-aliases/OpenApiAccessViolation.md) | -           |

## Functions

| Function                                                                                  | Description                                                                                                                           |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [assertOpenApiRouteFileTags](functions/assertOpenApiRouteFileTags.md)                     | Throw if any route YAML operation uses a tag outside the enforced allowlist or does not declare its access (`security` / `x-public`). |
| [findOpenApiRouteFileAccessViolations](functions/findOpenApiRouteFileAccessViolations.md) | Scan routes YAML under a spec package for operations whose access is not declared with OpenAPI `security` or `x-public: true`.        |
| [findUnknownOpenApiRouteFileTags](functions/findUnknownOpenApiRouteFileTags.md)           | -                                                                                                                                     |
