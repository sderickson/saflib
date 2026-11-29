[**@saflib/review**](../../../index.md)

---

# Function: buildBranchReview()

> **buildBranchReview**(`store`, `options`, `base`, `head`): `Promise`\<`ReturnsError`\<[`BuiltReview`](../interfaces/BuiltReview.md), `GitCommandError`\>\>

## Parameters

| Parameter   | Type                                                                     | Description                                                                   |
| ----------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `store`     | [`BlobFactStore`](../../../facts/blob-facts/interfaces/BlobFactStore.md) | Where parsed file facts are cached (the dev site's database, or a directory). |
| `options`   | [`BuildReviewOptions`](../interfaces/BuildReviewOptions.md)              | -                                                                             |
| `base`      | \{ `hash`: `string`; `ref`: `string`; \}                                 | -                                                                             |
| `base.hash` | `string`                                                                 | -                                                                             |
| `base.ref`  | `string`                                                                 | -                                                                             |
| `head`      | \{ `hash`: `string`; `ref`: `string`; \}                                 | -                                                                             |
| `head.hash` | `string`                                                                 | -                                                                             |
| `head.ref`  | `string`                                                                 | -                                                                             |

## Returns

`Promise`\<`ReturnsError`\<[`BuiltReview`](../interfaces/BuiltReview.md), `GitCommandError`\>\>
