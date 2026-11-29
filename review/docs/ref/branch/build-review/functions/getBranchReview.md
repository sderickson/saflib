[**@saflib/review**](../../../index.md)

---

# Function: getBranchReview()

> **getBranchReview**(`store`, `options`, `baseRef?`, `headRef?`): `Promise`\<`ReturnsError`\<[`BuiltReview`](../interfaces/BuiltReview.md), `GitCommandError`\>\>

The review of `headRef` against its fork point with `baseRef`
(default `main`), cached per commit pair.

## Parameters

| Parameter  | Type                                                                     | Default value | Description                                                                   |
| ---------- | ------------------------------------------------------------------------ | ------------- | ----------------------------------------------------------------------------- |
| `store`    | [`BlobFactStore`](../../../facts/blob-facts/interfaces/BlobFactStore.md) | `undefined`   | Where parsed file facts are cached (the dev site's database, or a directory). |
| `options`  | [`BuildReviewOptions`](../interfaces/BuildReviewOptions.md)              | `undefined`   | -                                                                             |
| `baseRef?` | `string`                                                                 | `"main"`      | -                                                                             |
| `headRef?` | `string`                                                                 | `"HEAD"`      | -                                                                             |

## Returns

`Promise`\<`ReturnsError`\<[`BuiltReview`](../interfaces/BuiltReview.md), `GitCommandError`\>\>
