[**@saflib/review**](../../index.md)

---

# branch/commits

## Interfaces

| Interface                                          | Description |
| -------------------------------------------------- | ----------- |
| [BranchCommit](interfaces/BranchCommit.md)         | -           |
| [CommitFileChange](interfaces/CommitFileChange.md) | -           |

## Functions

| Function                                            | Description                                                                              |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [attachCommits](functions/attachCommits.md)         | Set `commits` on each item: the hashes (oldest first) of branch commits that changed it. |
| [listBranchCommits](functions/listBranchCommits.md) | Commits from `base` (exclusive) to `head`, oldest first, with their changed lines.       |
| [parseLogPatch](functions/parseLogPatch.md)         | -                                                                                        |
