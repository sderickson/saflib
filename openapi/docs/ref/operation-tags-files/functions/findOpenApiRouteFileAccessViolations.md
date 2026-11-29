[**@saflib/openapi**](../../index.md)

---

# Function: findOpenApiRouteFileAccessViolations()

> **findOpenApiRouteFileAccessViolations**(`packageRoot`): [`OpenApiAccessViolation`](../type-aliases/OpenApiAccessViolation.md)[]

Scan routes YAML under a spec package for operations whose access is not
declared with OpenAPI `security` or `x-public: true`.

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `packageRoot` | `string` |

## Returns

[`OpenApiAccessViolation`](../type-aliases/OpenApiAccessViolation.md)[]
