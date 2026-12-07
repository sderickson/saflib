[**@saflib/git**](../../../index.md)

---

# Function: listIgnored()

> **listIgnored**(`repoRoot`, `paths`): `ReturnsError`\<`string`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Untracked files under `paths` (repo-relative) that git ignores. Wholly
ignored directories collapse to a single entry with a trailing `/`
(e.g. `pkg/node_modules/`), so this stays cheap on large trees.

Useful for spotting content that tree hashes can't see but that some other
consumer (e.g. a Docker build context) still picks up.

## Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `repoRoot` | `string`            |
| `paths`    | readonly `string`[] |

## Returns

`ReturnsError`\<`string`[], [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
