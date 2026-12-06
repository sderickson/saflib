[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: listReviewComments

> `const` **listReviewComments**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md)[], `never`\>\>

Every comment on a branch's review narrative (by its key), oldest first.

## Parameters

| Parameter       | Type                      |
| --------------- | ------------------------- |
| `dbKey`         | `symbol`                  |
| `params`        | \{ `branch`: `string`; \} |
| `params.branch` | `string`                  |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md)[], `never`\>\>
