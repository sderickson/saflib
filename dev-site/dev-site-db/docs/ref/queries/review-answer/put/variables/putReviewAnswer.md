[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: putReviewAnswer

> `const` **putReviewAnswer**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewAnswerEntity`](../../../../schemas/review-answer/interfaces/ReviewAnswerEntity.md) \| `null`, `never`\>\>

Save the reviewer's answer to one question, replacing any earlier one.
With neither a choice nor text, clears it instead (returns null).

## Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                          |
| `params`  | [`PutReviewAnswerParams`](../interfaces/PutReviewAnswerParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewAnswerEntity`](../../../../schemas/review-answer/interfaces/ReviewAnswerEntity.md) \| `null`, `never`\>\>
