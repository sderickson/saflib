[**@saflib/express**](../../../index.md)

---

# Function: httpRouteFromOperationSpec()

> **httpRouteFromOperationSpec**(`apiSpec`): `object`

Read the single method + path from a per-operation OpenAPI document
(`operationJsonSpec` from `@…-spec/operations/<id>`). OpenAPI `{id}` path
params become Express `:id`.

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `apiSpec` | `OpenApiDocument` |

## Returns

`object`

### method

> **method**: [`RouteHttpMethod`](../type-aliases/RouteHttpMethod.md)

### path

> **path**: `string`
