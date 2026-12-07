[**@saflib/git**](../../../index.md)

---

# Interface: ScratchIndex

A throwaway git index, seeded from a real commit's tree, that a caller
can mutate (via [setIndexEntry](../functions/setIndexEntry.md)) and flush (via writeTree)
to build a new tree without ever touching the repo's real index or
working tree. Only holds path/mode/hash entries, never blob content —
cheap regardless of how large the changed files are.

## Properties

### indexPath

> **indexPath**: `string`

---

### repoRoot

> **repoRoot**: `string`

---

### tmpDir

> **tmpDir**: `string`
