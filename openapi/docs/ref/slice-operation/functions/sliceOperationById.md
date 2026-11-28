[**@saflib/openapi**](../../index.md)

---

# Function: sliceOperationById()

> **sliceOperationById**\<`T`\>(`document`, `operationId`): `T`

[sliceOperation](sliceOperation.md) by operation id: the one-operation document a route
validates against, cut from the package's complete OpenAPI document. The
result is a deep copy: validators may annotate the document they are given,
and slices of one document must not share objects. It remembers the
document it came from (see [fullDocumentForValidation](fullDocumentForValidation.md)).

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` |

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `document`    | `T`      |
| `operationId` | `string` |

## Returns

`T`
