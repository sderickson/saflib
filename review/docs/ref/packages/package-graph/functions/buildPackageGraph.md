[**@saflib/review**](../../../index.md)

---

# Function: buildPackageGraph()

> **buildPackageGraph**(`manifests`, `options`): [`PackageGraph`](../interfaces/PackageGraph.md)

Build the graph from manifests already loaded for `hash`.

## Parameters

| Parameter               | Type                                                                           | Description                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `manifests`             | [`PackageManifest`](../../package-manifests/interfaces/PackageManifest.md)[]   | -                                                                                                                 |
| `options`               | \{ `hash`: `string`; `product_root`: `string`; `productRoots?`: `string`[]; \} | -                                                                                                                 |
| `options.hash`          | `string`                                                                       | -                                                                                                                 |
| `options.product_root`  | `string`                                                                       | -                                                                                                                 |
| `options.productRoots?` | `string`[]                                                                     | Product roots in the tree (see productRootsInTree): layer rules apply within each. Default: `product_root` alone. |

## Returns

[`PackageGraph`](../interfaces/PackageGraph.md)
