[**@saflib/review**](../../../index.md)

---

# Interface: BlobFactStore

Where facts are kept between runs: the dev site uses its database, the CLI
a cache directory (see `createDirectoryFactStore`).

## Methods

### getByHashes()

> **getByHashes**(`hashes`): `Promise`\<[`BlobFact`](BlobFact.md)[]\>

#### Parameters

| Parameter | Type       |
| --------- | ---------- |
| `hashes`  | `string`[] |

#### Returns

`Promise`\<[`BlobFact`](BlobFact.md)[]\>

---

### upsertMany()

> **upsertMany**(`facts`): `Promise`\<`void`\>

#### Parameters

| Parameter | Type                        |
| --------- | --------------------------- |
| `facts`   | [`BlobFact`](BlobFact.md)[] |

#### Returns

`Promise`\<`void`\>
