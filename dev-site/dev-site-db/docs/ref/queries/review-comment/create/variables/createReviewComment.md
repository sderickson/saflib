[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: createReviewComment

> `const` **createReviewComment**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md), `never`\>\>

Add a reviewer's comment on one bundle of a branch's review narrative.

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                    |
| `params`  | [`CreateReviewCommentParams`](../type-aliases/CreateReviewCommentParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewCommentEntity`](../../../../schemas/review-comment/interfaces/ReviewCommentEntity.md), `never`\>\>
