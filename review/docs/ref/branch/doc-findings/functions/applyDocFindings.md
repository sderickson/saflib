[**@saflib/review**](../../../index.md)

---

# Function: applyDocFindings()

> **applyDocFindings**(`items`, `headDocs`, `options?`): `string`[]

Sets `doc_findings` on the package's public export items; returns the package-level findings.

## Parameters

| Parameter  | Type                                                      |
| ---------- | --------------------------------------------------------- |
| `items`    | [`ReviewItem`](../../types/interfaces/ReviewItem.md)[]    |
| `headDocs` | [`Candidate`](../../side/interfaces/Candidate.md)[]       |
| `options?` | [`DocFindingOptions`](../interfaces/DocFindingOptions.md) |

## Returns

`string`[]
