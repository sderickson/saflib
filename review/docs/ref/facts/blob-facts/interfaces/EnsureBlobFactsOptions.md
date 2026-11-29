[**@saflib/review**](../../../index.md)

---

# Interface: EnsureBlobFactsOptions

## Properties

### log?

> `optional` **log?**: (`message`) => `void`

Progress lines (parsing counts and timing).

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `message` | `string` |

#### Returns

`void`

---

### onParsed?

> `optional` **onParsed?**: (`done`, `total`) => `void`

Called as missing blobs are parsed (`done` of `total`).

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `done`    | `number` |
| `total`   | `number` |

#### Returns

`void`
