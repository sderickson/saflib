[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: deleteReviewComment

> `const` **deleteReviewComment**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md), [`ReviewCommentNotFoundError`](../../../../errors/classes/ReviewCommentNotFoundError.md)\>\>

Delete one comment on a branch's review narrative; returns it.

## Parameters

| Parameter       | Type                                      |
| --------------- | ----------------------------------------- |
| `dbKey`         | `symbol`                                  |
| `params`        | \{ `branch`: `string`; `id`: `string`; \} |
| `params.branch` | `string`                                  |
| `params.id`     | `string`                                  |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md), [`ReviewCommentNotFoundError`](../../../../errors/classes/ReviewCommentNotFoundError.md)\>\>
