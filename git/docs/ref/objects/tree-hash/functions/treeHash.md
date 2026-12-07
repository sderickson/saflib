[**@saflib/git**](../../../index.md)

---

# Function: treeHash()

> **treeHash**(`repoRoot`, `rev`, `path`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Object hash of `path` (repo-relative) at `rev` — a tree hash for a
directory, a blob hash for a file. Empty `path` means the root tree.

Because git content-addresses trees, two revs with identical content under
`path` return the same hash regardless of history (rebases, squashes and
reverts included).

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `repoRoot` | `string` |
| `rev`      | `string` |
| `path`     | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
