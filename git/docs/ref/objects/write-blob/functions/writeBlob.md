[**@saflib/git**](../../../index.md)

---

# Function: writeBlob()

> **writeBlob**(`repoRoot`, `content`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Writes `content` into the object database as a blob, without touching
the working tree or index. Content-addressed — writing the same bytes
twice (even for a different logical file) yields the same hash.
Accepts a Buffer for binary files (fonts, images, …).

## Parameters

| Parameter  | Type                                      |
| ---------- | ----------------------------------------- |
| `repoRoot` | `string`                                  |
| `content`  | `string` \| `Buffer`\<`ArrayBufferLike`\> |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
