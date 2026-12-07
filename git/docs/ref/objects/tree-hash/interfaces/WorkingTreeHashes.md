[**@saflib/git**](../../../index.md)

---

# Interface: WorkingTreeHashes

## Properties

### dirty

> **dirty**: `boolean`

`true` when any requested path differs from `HEAD`.

---

### dirtyPaths

> **dirtyPaths**: `string`[]

Paths whose working-tree hash differs from `HEAD`'s.

---

### hashes

> **hashes**: `Record`\<`string`, `string` \| `null`\>

Object hash per requested path, reflecting the working tree (tracked
modifications, deletions, and untracked-but-not-ignored files).
`null` when the path has no git-visible content (doesn't exist, or is
entirely ignored).
