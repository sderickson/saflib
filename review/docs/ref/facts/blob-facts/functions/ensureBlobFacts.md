[**@saflib/review**](../../../index.md)

---

# Function: ensureBlobFacts()

> **ensureBlobFacts**(`store`, `repo_root`, `blobHashes`, `options?`): `Promise`\<`ReturnsError`\<`Map`\<`string`, [`BlobFact`](../interfaces/BlobFact.md)\>, `GitCommandError`\>\>

Facts for the given blobs (current analyzer version), parsing and storing the missing ones.

## Parameters

| Parameter    | Type                                                                |
| ------------ | ------------------------------------------------------------------- |
| `store`      | [`BlobFactStore`](../interfaces/BlobFactStore.md)                   |
| `repo_root`  | `string`                                                            |
| `blobHashes` | `string`[]                                                          |
| `options?`   | [`EnsureBlobFactsOptions`](../interfaces/EnsureBlobFactsOptions.md) |

## Returns

`Promise`\<`ReturnsError`\<`Map`\<`string`, [`BlobFact`](../interfaces/BlobFact.md)\>, `GitCommandError`\>\>
