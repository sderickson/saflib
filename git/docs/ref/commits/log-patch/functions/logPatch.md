[**@saflib/git**](../../../index.md)

---

# Function: logPatch()

> **logPatch**(`repoRoot`, `range`, `format`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

`git log --reverse -p -U0 -M` over `range` (e.g. `base..head`), oldest
first: each commit's header in `format`, then only its changed lines (no
context). One call for a whole branch. Merge commits are left out: merging
main into a branch only brings in work already reviewed there.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `range`    | `string` |
| `format`   | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
