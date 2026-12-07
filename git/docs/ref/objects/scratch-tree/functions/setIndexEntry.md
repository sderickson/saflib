[**@saflib/git**](../../../index.md)

---

# Function: setIndexEntry()

> **setIndexEntry**(`scratch`, `path`, `blobHash`): `ReturnsError`\<`void`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Stages `path` (repo-relative) at `blobHash`, mode `100644` (regular file).

## Parameters

| Parameter  | Type                                            |
| ---------- | ----------------------------------------------- |
| `scratch`  | [`ScratchIndex`](../interfaces/ScratchIndex.md) |
| `path`     | `string`                                        |
| `blobHash` | `string`                                        |

## Returns

`ReturnsError`\<`void`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
