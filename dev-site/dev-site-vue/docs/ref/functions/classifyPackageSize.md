[**@saflib/dev-site-vue**](../index.md)

---

# Function: classifyPackageSize()

> **classifyPackageSize**(`input`): [`PackageSizeTier`](../type-aliases/PackageSizeTier.md)

Classify package size. LOC is the main signal; very high test-file counts
can nudge M→L or L→XL when near a boundary (many concerns / surfaces).

## Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `input`   | `PackageSizeInput` |

## Returns

[`PackageSizeTier`](../type-aliases/PackageSizeTier.md)
