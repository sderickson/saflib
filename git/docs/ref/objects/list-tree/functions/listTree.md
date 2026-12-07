[**@saflib/git**](../../../index.md)

---

# Function: listTree()

> **listTree**(`repoRoot`, `commitHash`, `pathspec?`): `ReturnsError`\<[`GitTreeEntry`](../interfaces/GitTreeEntry.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

List every blob at `commitHash` (recursive) without checking anything out.
Directories / trees / commits / tags are skipped — only `blob` entries are
returned. Paths are relative to the repo root.

`pathspec`, if given, scopes the listing to one or more files/directories
(e.g. for a workflow preview materializing only the paths a step touches,
without listing the whole repo).

## Parameters

| Parameter    | Type                            |
| ------------ | ------------------------------- |
| `repoRoot`   | `string`                        |
| `commitHash` | `string`                        |
| `pathspec?`  | `string` \| readonly `string`[] |

## Returns

`ReturnsError`\<[`GitTreeEntry`](../interfaces/GitTreeEntry.md)[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
