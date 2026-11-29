[**@saflib/review**](../../../index.md)

---

# Function: listBranchCommits()

> **listBranchCommits**(`repoRoot`, `base`, `head`): `ReturnsError`\<[`BranchCommit`](../interfaces/BranchCommit.md)[], `GitCommandError`\>

Commits from `base` (exclusive) to `head`, oldest first, with their changed lines.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `base`     | `string` |
| `head`     | `string` |

## Returns

`ReturnsError`\<[`BranchCommit`](../interfaces/BranchCommit.md)[], `GitCommandError`\>
