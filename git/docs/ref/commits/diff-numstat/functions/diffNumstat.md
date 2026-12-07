[**@saflib/git**](../../../index.md)

---

# Function: diffNumstat()

> **diffNumstat**(`repoRoot`, `fromRef`, `toRef`): `ReturnsError`\<[`GitNumstat`](../interfaces/GitNumstat.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Lines added and removed per file from `fromRef` to `toRef`, with renames
detected (`git diff --numstat -z -M`). One git call for the whole diff.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `fromRef`  | `string` |
| `toRef`    | `string` |

## Returns

`ReturnsError`\<[`GitNumstat`](../interfaces/GitNumstat.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
