[**@saflib/dev-site-db**](../../../../index.md)

---

# Variable: putReviewNarrative

> `const` **putReviewNarrative**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`ReviewNarrativeEntity`](../../../../schemas/review-narratives/interfaces/ReviewNarrativeEntity.md), `never`\>\>

Replace a branch's narrative.

## Parameters

| Parameter         | Type                                                                                                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dbKey`           | `symbol`                                                                                                                                                                          |
| `params`          | \{ `base`: `string`; `branch`: `string`; `document`: [`ReviewNarrativeDocument`](../../../../schemas/review-narratives/interfaces/ReviewNarrativeDocument.md); `now?`: `Date`; \} |
| `params.base`     | `string`                                                                                                                                                                          |
| `params.branch`   | `string`                                                                                                                                                                          |
| `params.document` | [`ReviewNarrativeDocument`](../../../../schemas/review-narratives/interfaces/ReviewNarrativeDocument.md)                                                                          |
| `params.now?`     | `Date`                                                                                                                                                                            |

## Returns

`Promise`\<`ReturnsError`\<[`ReviewNarrativeEntity`](../../../../schemas/review-narratives/interfaces/ReviewNarrativeEntity.md), `never`\>\>
