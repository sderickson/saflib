[**@saflib/docker**](../../index.md)

---

# Function: deriveImageName()

> **deriveImageName**(`packageName`, `buildName`): `string`

`@scope/pkg` + build `default` → `scope-pkg`; other builds append their
name (`@scope/pkg` + `prod/arm` → `scope-pkg-prod-arm`).

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `packageName` | `string` |
| `buildName`   | `string` |

## Returns

`string`
