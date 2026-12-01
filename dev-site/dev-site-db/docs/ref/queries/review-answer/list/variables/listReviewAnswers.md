[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: listReviewAnswers

> `const` **listReviewAnswers**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewAnswerEntity`](../../../../schemas/review-answer/interfaces/ReviewAnswerEntity.md)[], `never`\>\>

Every answer the reviewer has given on a branch.

## Parameters

| Parameter       | Type                      |
| --------------- | ------------------------- |
| `dbKey`         | `symbol`                  |
| `params`        | \{ `branch`: `string`; \} |
| `params.branch` | `string`                  |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewAnswerEntity`](../../../../schemas/review-answer/interfaces/ReviewAnswerEntity.md)[], `never`\>\>
