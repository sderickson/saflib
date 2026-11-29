[**@saflib/ops-http**](../../index.md)

---

# Function: checkDependencies()

> **checkDependencies**(`manifest`, `options?`): `Promise`\<[`DependencyReport`](../interfaces/DependencyReport.md)\>

Check a manifest against OSV.dev (advisories for every installed package)
the npm registry (latest version of each direct dependency), and
endoflife.date (Node's and the base OS's end of life). Never
throws; failed lookups are listed in `errors`.

## Parameters

| Parameter  | Type                                                        |
| ---------- | ----------------------------------------------------------- |
| `manifest` | [`DependencyManifest`](../interfaces/DependencyManifest.md) |
| `options?` | `CheckOptions`                                              |

## Returns

`Promise`\<[`DependencyReport`](../interfaces/DependencyReport.md)\>
