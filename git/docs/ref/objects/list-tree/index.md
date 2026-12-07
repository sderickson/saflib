[**@saflib/git**](../../index.md)

---

# objects/list-tree

## Interfaces

| Interface                                  | Description                                                                |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| [GitTreeEntry](interfaces/GitTreeEntry.md) | One tree entry returned by [listTree](functions/listTree.md) (blobs only). |

## Functions

| Function                          | Description                                                                                                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [listTree](functions/listTree.md) | List every blob at `commitHash` (recursive) without checking anything out. Directories / trees / commits / tags are skipped — only `blob` entries are returned. Paths are relative to the repo root. |
