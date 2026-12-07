[**@saflib/git**](../../index.md)

---

# objects/scratch-tree

## Interfaces

| Interface                                  | Description                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ScratchIndex](interfaces/ScratchIndex.md) | A throwaway git index, seeded from a real commit's tree, that a caller can mutate (via [setIndexEntry](functions/setIndexEntry.md)) and flush (via writeTree) to build a new tree without ever touching the repo's real index or working tree. Only holds path/mode/hash entries, never blob content — cheap regardless of how large the changed files are. |

## Functions

| Function                                            | Description                                                                |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| [closeScratchIndex](functions/closeScratchIndex.md) | Deletes the scratch index's backing temp file/directory.                   |
| [openScratchIndex](functions/openScratchIndex.md)   | Opens a scratch index seeded from `baseHash`'s tree.                       |
| [setIndexEntry](functions/setIndexEntry.md)         | Stages `path` (repo-relative) at `blobHash`, mode `100644` (regular file). |
| [writeScratchTree](functions/writeScratchTree.md)   | Writes the scratch index's current contents out as a tree object.          |
