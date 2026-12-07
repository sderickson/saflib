[**@saflib/git**](../../index.md)

---

# objects/tree-hash

## Interfaces

| Interface                                            | Description |
| ---------------------------------------------------- | ----------- |
| [WorkingTreeHashes](interfaces/WorkingTreeHashes.md) | -           |

## Functions

| Function                                            | Description                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [objectHashesAt](functions/objectHashesAt.md)       | Batch form of [treeHash](functions/treeHash.md): the object hash of every path at `treeish` (a commit or tree) in one `ls-tree` call. Missing paths map to `null`. A submodule path maps to its gitlink — the submodule commit it points at. (`ls-tree` rather than `cat-file --batch-check`, which reports gitlinks as missing because the submodule's commit isn't in this repo's object store.) |
| [treeHash](functions/treeHash.md)                   | Object hash of `path` (repo-relative) at `rev` — a tree hash for a directory, a blob hash for a file. Empty `path` means the root tree.                                                                                                                                                                                                                                                            |
| [workingTreeHashes](functions/workingTreeHashes.md) | Like [treeHash](functions/treeHash.md) at `HEAD`, but for the _working tree_: uncommitted edits, deletions and new (non-ignored) files under `paths` are included.                                                                                                                                                                                                                                 |
