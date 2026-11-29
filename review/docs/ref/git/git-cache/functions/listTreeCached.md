[**@saflib/review**](../../../index.md)

---

# Function: listTreeCached()

> **listTreeCached**(`repoRoot`, `commitHash`): `ReturnsError`\<readonly `GitTreeEntry`[], `GitCommandError`\>

listTree over the whole repo, cached when `commitHash` is a full
hash. Callers must not mutate the returned array.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `repoRoot`   | `string` |
| `commitHash` | `string` |

## Returns

`ReturnsError`\<readonly `GitTreeEntry`[], `GitCommandError`\>
