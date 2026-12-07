[**@saflib/git**](../../../index.md)

---

# Function: addedLines()

> **addedLines**(`repoRoot`, `since`, `file`): `ReturnsError`\<`object`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

The lines `file` gained between `since` and the working tree, numbered
in the current file: all of it when it's new or untracked, none when
it was deleted.

## Parameters

| Parameter  | Type                                          |
| ---------- | --------------------------------------------- |
| `repoRoot` | `string`                                      |
| `since`    | `string`                                      |
| `file`     | [`ChangedFile`](../interfaces/ChangedFile.md) |

## Returns

`ReturnsError`\<`object`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
