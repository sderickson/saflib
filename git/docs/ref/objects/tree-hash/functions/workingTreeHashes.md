[**@saflib/git**](../../../index.md)

---

# Function: workingTreeHashes()

> **workingTreeHashes**(`repoRoot`, `paths`): `ReturnsError`\<[`WorkingTreeHashes`](../interfaces/WorkingTreeHashes.md), [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Like [treeHash](treeHash.md) at `HEAD`, but for the _working tree_: uncommitted
edits, deletions and new (non-ignored) files under `paths` are included.

Works on a scratch copy of the repo's index (falling back to `HEAD`'s tree
when there is no index yet), so the real index and working tree are never
touched. Copying the real index — rather than seeding from `HEAD` — keeps
git's stat cache, so unchanged files aren't re-hashed.

Paths are repo-relative. Paths inside a submodule hash to the submodule's
gitlink (its checked-out commit), not its working tree — resolve such paths
against the submodule with `repoRootFor` (working-tree/repo-root) first.

## Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `repoRoot` | `string`            |
| `paths`    | readonly `string`[] |

## Returns

`ReturnsError`\<[`WorkingTreeHashes`](../interfaces/WorkingTreeHashes.md), [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
