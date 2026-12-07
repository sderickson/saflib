[**@saflib/git**](../../../index.md)

---

# Function: changedFiles()

> **changedFiles**(`repoRoot`, `since`): `ReturnsError`\<[`ChangedFile`](../interfaces/ChangedFile.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Files that differ between `since` and the working tree: committed,
staged and unstaged changes, plus untracked files (as added). Submodule
pointers are left out; a submodule's changes are its own repo's.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `since`    | `string` |

## Returns

`ReturnsError`\<[`ChangedFile`](../interfaces/ChangedFile.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
