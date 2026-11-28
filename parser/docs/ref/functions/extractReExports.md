[**@saflib/parser**](../index.md)

---

# Function: extractReExports()

> **extractReExports**(`source`): [`ReExportEntry`](../interfaces/ReExportEntry.md)[]

Extract `export … from "…"` declarations (syntactic parser only), keeping
which name each re-export takes from the target module. Used to resolve a
package's public surface from its entry points.

- `export * from "./a"` → `{ specifier: "./a", names: null }`
- `export * as ns from "./a"` → `{ specifier: "./a", names: null, namespace: "ns" }`
- `export { a, b as c } from "./a"` → names `[{ exported: "a", local: "a" }, { exported: "c", local: "b" }]`

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `source`  | `string` |

## Returns

[`ReExportEntry`](../interfaces/ReExportEntry.md)[]
