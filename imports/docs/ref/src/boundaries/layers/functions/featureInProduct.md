[**@saflib/imports**](../../../../index.md)

---

# Function: featureInProduct()

> **featureInProduct**(`relativeDir`, `override?`): `object`

The feature of a package at `relativeDir` (posix, relative to its product
root): its first directory, or `""` directly in the product root, unless
`saf.feature` (`override`) names one. Pure, for callers that read packages
from somewhere other than the filesystem (e.g. a git commit).

## Parameters

| Parameter     | Type      |
| ------------- | --------- |
| `relativeDir` | `string`  |
| `override?`   | `unknown` |

## Returns

`object`

### core

> **core**: `boolean`

### feature

> **feature**: `string`
