[**@saflib/imports**](../../index.md)

---

# Function: createTreeResolveImportTarget()

> **createTreeResolveImportTarget**(`options`): (`importerPath`, `specifier`) => `string` \| `null`

Resolve import specifiers to repo-relative paths using a commit tree (no FS).
Handles `#` import maps, relative imports, and workspace package exports.

Results are memoized: the options describe one fixed tree, and callers
resolve the same imports once per package they score.

## Parameters

| Parameter | Type                                   |
| --------- | -------------------------------------- |
| `options` | `CreateTreeResolveImportTargetOptions` |

## Returns

(`importerPath`, `specifier`) => `string` \| `null`
