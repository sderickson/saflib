[**@saflib/openapi**](../index.md)

---

# slice-operation

## Interfaces

| Interface                                      | Description |
| ---------------------------------------------- | ----------- |
| [OpenApiDoc](interfaces/OpenApiDoc.md)         | -           |
| [OperationEntry](interfaces/OperationEntry.md) | -           |

## Functions

| Function                                                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [collectOperationsFromBundled](functions/collectOperationsFromBundled.md) | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| [fullDocumentForValidation](functions/fullDocumentForValidation.md)       | The complete document a [sliceOperationById](functions/sliceOperationById.md) slice was cut from, as one private copy per document (so validators may annotate it without touching the original). Lets every route cut from one document share a single request validator: building a validator is expensive, so one per route made startup slow. Undefined for documents that aren't slices, and for documents with refs to other files (see hasExternalRef): those validate per slice as before. |
| [sliceOperation](functions/sliceOperation.md)                             | -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| [sliceOperationById](functions/sliceOperationById.md)                     | [sliceOperation](functions/sliceOperation.md) by operation id: the one-operation document a route validates against, cut from the package's complete OpenAPI document. The result is a deep copy: validators may annotate the document they are given, and slices of one document must not share objects. It remembers the document it came from (see [fullDocumentForValidation](functions/fullDocumentForValidation.md)).                                                                        |
