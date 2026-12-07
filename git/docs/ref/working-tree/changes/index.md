[**@saflib/git**](../../index.md)

---

# working-tree/changes

## Interfaces

| Interface                                | Description                                                                |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| [ChangedFile](interfaces/ChangedFile.md) | One changed file, repo-relative. `R` is a rename (`from` is the old path). |

## Functions

| Function                                                      | Description                                                                                                                                                                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [addedLines](functions/addedLines.md)                         | The lines `file` gained between `since` and the working tree, numbered in the current file: all of it when it's new or untracked, none when it was deleted.                                                  |
| [changedFiles](functions/changedFiles.md)                     | Files that differ between `since` and the working tree: committed, staged and unstaged changes, plus untracked files (as added). Submodule pointers are left out; a submodule's changes are its own repo's.  |
| [isClean](functions/isClean.md)                               | Whether the working tree has no uncommitted or untracked changes (submodules' own changes aside).                                                                                                            |
| [parseAddedLines](functions/parseAddedLines.md)               | The `+` lines of a `git diff -U0`, numbered in the new file.                                                                                                                                                 |
| [parseNameStatus](functions/parseNameStatus.md)               | Parses `git diff --name-status -M` output (copies read as adds).                                                                                                                                             |
| [snapshotWorkingTree](functions/snapshotWorkingTree.md)       | A commit holding the working tree's tracked state without touching it (`git stash create`: its first parent is HEAD), or HEAD itself when nothing is uncommitted. Untracked files aren't in it.              |
| [workingTreeFingerprint](functions/workingTreeFingerprint.md) | A hash of the working tree's whole state: HEAD, uncommitted changes and untracked files' contents. Equal fingerprints mean nothing changed, so a result computed for one (a passing check, say) still holds. |
