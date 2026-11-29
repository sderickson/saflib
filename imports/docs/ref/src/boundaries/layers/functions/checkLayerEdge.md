[**@saflib/imports**](../../../../index.md)

---

# Function: checkLayerEdge()

> **checkLayerEdge**(`from`, `to`, `subpath`): [`LayerFinding`](../interfaces/LayerFinding.md) \| `undefined`

The layer rule a runtime dependency `from` → `to` breaks, if any. `subpath`
is the imported path within `to` (undefined for a declared dependency with
no import yet).

## Parameters

| Parameter | Type                                            |
| --------- | ----------------------------------------------- |
| `from`    | [`LayerPackage`](../interfaces/LayerPackage.md) |
| `to`      | [`LayerPackage`](../interfaces/LayerPackage.md) |
| `subpath` | `string` \| `undefined`                         |

## Returns

[`LayerFinding`](../interfaces/LayerFinding.md) \| `undefined`
