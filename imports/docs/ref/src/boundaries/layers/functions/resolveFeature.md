[**@saflib/imports**](../../../../index.md)

---

# Function: resolveFeature()

> **resolveFeature**(`dir`, `rootDir`, `override?`): `object`

A package's feature: the first directory under its product root (the
nearest ancestor with a `service/` directory), or `""` for packages directly
in the product root. `saf.feature` overrides it. Without a product root, the
package's parent directory is its feature, nothing is core, and layer
rules don't apply.

## Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `dir`       | `string`  |
| `rootDir`   | `string`  |
| `override?` | `unknown` |

## Returns

`object`

### core

> **core**: `boolean`

### feature

> **feature**: `string`

### productRoot?

> `optional` **productRoot?**: `string`
