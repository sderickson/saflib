[**@saflib/openapi**](../index.md)

---

# index

## Interfaces

| Interface                              | Description |
| -------------------------------------- | ----------- |
| [components](interfaces/components.md) | -           |

## Type Aliases

| Type Alias                                                             | Description                                                                      |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Address](type-aliases/Address.md)                                     | -                                                                                |
| [ExtractRequestBody](type-aliases/ExtractRequestBody.md)               | Convenience type to lookup the request body by operationId.                      |
| [ExtractRequestPathParams](type-aliases/ExtractRequestPathParams.md)   | Convenience type to lookup the path params by operationId.                       |
| [ExtractRequestQueryParams](type-aliases/ExtractRequestQueryParams.md) | Convenience type to lookup the query params by operationId.                      |
| [ExtractResponseBody](type-aliases/ExtractResponseBody.md)             | Convenience type to lookup the response body by operationId.                     |
| [OpenApiDocument](type-aliases/OpenApiDocument.md)                     | Bundled OpenAPI document accepted by express-openapi-validator (3.0.x or 3.1.x). |
| [OpenApiEnforcedTag](type-aliases/OpenApiEnforcedTag.md)               | -                                                                                |
| [OpenApiEnforcedTagMeta](type-aliases/OpenApiEnforcedTagMeta.md)       | -                                                                                |
| [OpenApiTagViolation](type-aliases/OpenApiTagViolation.md)             | -                                                                                |

## Variables

| Variable                                                                        | Description                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [OPENAPI\_ENFORCED\_TAG\_CATALOG](variables/OPENAPI_ENFORCED_TAG_CATALOG.md)    | -                                                                                                                                                                                                              |
| [OPENAPI\_ENFORCED\_TAG\_SET](variables/OPENAPI_ENFORCED_TAG_SET.md)            | -                                                                                                                                                                                                              |
| [OPENAPI\_ENFORCED\_TAGS](variables/OPENAPI_ENFORCED_TAGS.md)                   | -                                                                                                                                                                                                              |
| [OPENAPI\_EXTENSION\_PUBLIC](variables/OPENAPI_EXTENSION_PUBLIC.md)             | Operation extension marking an intentionally unauthenticated route. Access is otherwise declared with OpenAPI `security` (not tags); plain `security: []` is rejected so that going public is always explicit. |
| [OPENAPI\_TAG\_BACKGROUND](variables/OPENAPI_TAG_BACKGROUND.md)                 | Marks an operation as invocable by the job queue.                                                                                                                                                              |
| [OPENAPI\_TAG\_BLOCK\_HTML\_EXEMPT](variables/OPENAPI_TAG_BLOCK_HTML_EXEMPT.md) | Skip global JSON body HTML blocking (e.g. concert program markdown).                                                                                                                                           |
| [OPENAPI\_TAG\_CSRF\_EXEMPT](variables/OPENAPI_TAG_CSRF_EXEMPT.md)              | OpenAPI operation tags that change runtime behavior.                                                                                                                                                           |

## Functions

| Function                                                                        | Description                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [asOpenApiDocument](functions/asOpenApiDocument.md)                             | Cast an inline OpenAPI object (e.g. in tests) to [OpenApiDocument](type-aliases/OpenApiDocument.md).                                                                                                                       |
| [assertOpenApiOperationTags](functions/assertOpenApiOperationTags.md)           | Throw if any operation uses a tag outside [OPENAPI\_ENFORCED\_TAGS](variables/OPENAPI_ENFORCED_TAGS.md). Call at startup when loading a product OpenAPI document (and from package tests).                                 |
| [castJson](functions/castJson.md)                                               | OpenAPI JSON from `import * as json from "./openapi.json" with { type: "json" }`.                                                                                                                                          |
| [findOperationAccessProblem](functions/findOperationAccessProblem.md)           | Why an operation's access declaration is invalid, or `undefined` when it is valid: exactly one of a non-empty `security` or `x-public: true` (which may sit alongside `security: []` to override a document-wide default). |
| [findUnknownOpenApiOperationTags](functions/findUnknownOpenApiOperationTags.md) | Collect unknown operation tags from a bundled (or single-operation) OpenAPI document.                                                                                                                                      |
