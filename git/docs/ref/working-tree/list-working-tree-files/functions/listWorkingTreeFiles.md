[**@saflib/git**](../../../index.md)

---

# Function: listWorkingTreeFiles()

> **listWorkingTreeFiles**(`repoRoot`, `paths`): `ReturnsError`\<`string`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Files under `paths` (repo-relative) that exist in the index or are
untracked but not ignored — i.e. what `HEAD`'s tree misses for a dirty
working tree (new files, including ones inside brand-new directories).
Ignored content (e.g. `node_modules/`) is skipped.

## Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `repoRoot` | `string`            |
| `paths`    | readonly `string`[] |

## Returns

`ReturnsError`\<`string`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
