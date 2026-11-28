[**@saflib/dev-site-vue**](../index.md)

---

# Function: buildPackageDirTree()

> **buildPackageDirTree**(`packages`): [`PackageDirNode`](../interfaces/PackageDirNode.md)[]

Build a directory tree that stops at package.json roots (analyzed packages).
Intermediate path segments are dirs; leaf package directories are package nodes.

## Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `packages` | `PackageDirInput`[] |

## Returns

[`PackageDirNode`](../interfaces/PackageDirNode.md)[]
