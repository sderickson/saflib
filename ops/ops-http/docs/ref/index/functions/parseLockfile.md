[**@saflib/ops-http**](../../index.md)

---

# Function: parseLockfile()

> **parseLockfile**(`raw`, `nodeVersion?`): [`DependencyManifest`](../interfaces/DependencyManifest.md)

What this image actually runs, from its lockfile (npm v7+ `packages` map).
Images built by `saf-docker` install from a lockfile pruned to the image's
workspace packages, so it lists exactly what's deployed. Dev dependencies,
workspace links and duplicate name@version entries are skipped.

## Parameters

| Parameter      | Type     | Default value     |
| -------------- | -------- | ----------------- |
| `raw`          | `string` | `undefined`       |
| `nodeVersion?` | `string` | `process.version` |

## Returns

[`DependencyManifest`](../interfaces/DependencyManifest.md)
