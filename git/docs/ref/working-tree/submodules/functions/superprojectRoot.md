[**@saflib/git**](../../../index.md)

---

# Function: superprojectRoot()

> **superprojectRoot**(`repoRoot`): `ReturnsError`\<`string` \| `null`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

The working tree of the repo `repoRoot` is a submodule of, or null when it isn't one.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |

## Returns

`ReturnsError`\<`string` \| `null`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
