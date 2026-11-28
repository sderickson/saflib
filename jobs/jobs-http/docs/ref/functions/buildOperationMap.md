[**@saflib/jobs-http**](../index.md)

---

# Function: buildOperationMap()

> **buildOperationMap**(`apiSpec`): [`OperationMap`](../type-aliases/OperationMap.md)

Walk one or more OpenAPI documents and map every `operation_id` to its HTTP
method, path template, and whether it carries the `background` tag.

## Parameters

| Parameter | Type                                     |
| --------- | ---------------------------------------- |
| `apiSpec` | `OpenApiDocument` \| `OpenApiDocument`[] |

## Returns

[`OperationMap`](../type-aliases/OperationMap.md)
