[**@saflib/git**](../../../index.md)

---

# Function: openScratchIndex()

> **openScratchIndex**(`repoRoot`, `baseHash`): `ReturnsError`\<[`ScratchIndex`](../interfaces/ScratchIndex.md), [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Opens a scratch index seeded from `baseHash`'s tree.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `baseHash` | `string` |

## Returns

`ReturnsError`\<[`ScratchIndex`](../interfaces/ScratchIndex.md), [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
