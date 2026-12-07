[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: usePackageGraph()

> **usePackageGraph**(`subdomain`, `hash`): `UseQueryReturnType`\<\{ `package_graph`: \{ `edges`: `object`[]; `hash`: `string`; `packages`: `object`[]; `product_root`: `string`; \}; \}, `TanstackError`\>

The product's package graph at a commit (works for unanalyzed commits).

## Parameters

| Parameter   | Type                           |
| ----------- | ------------------------------ |
| `subdomain` | `string`                       |
| `hash`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `package_graph`: \{ `edges`: `object`[]; `hash`: `string`; `packages`: `object`[]; `product_root`: `string`; \}; \}, `TanstackError`\>
