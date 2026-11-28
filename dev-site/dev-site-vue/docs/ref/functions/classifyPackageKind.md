[**@saflib/dev-site-vue**](../index.md)

---

# Function: classifyPackageKind()

> **classifyPackageKind**(`kind`): [`PackageKind`](../type-aliases/PackageKind.md)

Coerce an API/package.json kind string. Unknown or missing values are `other`.
Server-side classification lives in `@saflib/monorepo` (`saf.kind` / identifier deps).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `kind`    | `string` |

## Returns

[`PackageKind`](../type-aliases/PackageKind.md)
