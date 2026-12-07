[**@saflib/git**](../../../index.md)

---

# Function: commitTree()

> **commitTree**(`repoRoot`, `treeHash`, `parentHash`, `message`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Builds a commit object from an existing tree, without touching the
working tree, the index, or any ref — the caller decides whether (and
how) the result is ever referenced. Uses a fixed identity unless one is set
in the environment, so it works where git has no user configured.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `repoRoot`   | `string` |
| `treeHash`   | `string` |
| `parentHash` | `string` |
| `message`    | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
