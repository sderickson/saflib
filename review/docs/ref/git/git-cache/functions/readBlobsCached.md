[**@saflib/review**](../../../index.md)

---

# Function: readBlobsCached()

> **readBlobsCached**(`repoRoot`, `blobHashes`): `ReturnsError`\<`Map`\<`string`, `string`\>, `GitCommandError`\>

readBlobs with blob texts cached by hash; only misses reach git.

## Parameters

| Parameter    | Type                |
| ------------ | ------------------- |
| `repoRoot`   | `string`            |
| `blobHashes` | readonly `string`[] |

## Returns

`ReturnsError`\<`Map`\<`string`, `string`\>, `GitCommandError`\>
