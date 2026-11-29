[**@saflib/openapi**](../../index.md)

---

# Function: fullDocumentForValidation()

> **fullDocumentForValidation**\<`T`\>(`slice`): `T` \| `undefined`

The complete document a [sliceOperationById](sliceOperationById.md) slice was cut from, as
one private copy per document (so validators may annotate it without
touching the original). Lets every route cut from one document share a
single request validator: building a validator is expensive, so one per
route made startup slow. Undefined for documents that aren't slices, and
for documents with refs to other files (see hasExternalRef): those
validate per slice as before.

## Type Parameters

| Type Parameter                                       |
| ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ `object` |

## Parameters

| Parameter | Type |
| --------- | ---- |
| `slice`   | `T`  |

## Returns

`T` \| `undefined`
