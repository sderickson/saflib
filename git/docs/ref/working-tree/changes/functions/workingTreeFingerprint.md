[**@saflib/git**](../../../index.md)

---

# Function: workingTreeFingerprint()

> **workingTreeFingerprint**(`repoRoot`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

A hash of the working tree's whole state: HEAD, uncommitted changes and
untracked files' contents. Equal fingerprints mean nothing changed, so a
result computed for one (a passing check, say) still holds.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
