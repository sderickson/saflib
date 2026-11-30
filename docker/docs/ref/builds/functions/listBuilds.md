[**@saflib/docker**](../../index.md)

---

# Function: listBuilds()

> **listBuilds**(`ctx`): [`Build`](../interfaces/Build.md)[]

All builds in the monorepo:

- a package-root `Dockerfile.template` is the package's `default` build;
- every `builds/<name…>/Dockerfile.template` is build `<name…>` (nested
  names allowed, e.g. `builds/prod/arm` → `prod/arm`).

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `ctx`     | `MonorepoContext` |

## Returns

[`Build`](../interfaces/Build.md)[]
