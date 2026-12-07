[**@saflib/git**](../../../index.md)

---

# Function: readNote()

> **readNote**(`repoRoot`, `ref`, `commit`): `ReturnsError`\<`string` \| `null`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

`commit`'s note under `refs/notes/<ref>`, or null when it has none.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `ref`      | `string` |
| `commit`   | `string` |

## Returns

`ReturnsError`\<`string` \| `null`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
