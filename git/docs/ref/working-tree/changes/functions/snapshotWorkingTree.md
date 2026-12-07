[**@saflib/git**](../../../index.md)

---

# Function: snapshotWorkingTree()

> **snapshotWorkingTree**(`repoRoot`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

A commit holding the working tree's tracked state without touching it
(`git stash create`: its first parent is HEAD), or HEAD itself when
nothing is uncommitted. Untracked files aren't in it.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
