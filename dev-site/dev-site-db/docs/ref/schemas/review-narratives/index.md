[**@saflib/dev-site-db**](../../index.md)

---

# schemas/review-narratives

## Interfaces

| Interface                                                          | Description                                                                                                                                                                 |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ReviewBundle](interfaces/ReviewBundle.md)                         | A group of commits with one purpose: a feature, a fix, a refactoring or upkeep.                                                                                             |
| [ReviewNarrativeDocument](interfaces/ReviewNarrativeDocument.md)   | -                                                                                                                                                                           |
| [ReviewNarrativeEntity](interfaces/ReviewNarrativeEntity.md)       | The author's account of a branch for review: an overview and bundles of commits. One per branch; replaced as a whole when updated.                                          |
| [ReviewQuestionDefinition](interfaces/ReviewQuestionDefinition.md) | A question the author poses in a bundle. Multiple choice when it has options, one of them current, so the summary describes things as they are; free-form when it has none. |
| [ReviewQuestionOption](interfaces/ReviewQuestionOption.md)         | A choice in a multiple-choice question.                                                                                                                                     |

## Type Aliases

| Type Alias                                                             | Description |
| ---------------------------------------------------------------------- | ----------- |
| [ReviewBundleKind](type-aliases/ReviewBundleKind.md)                   | -           |
| [ReviewNarrativeEntityTest](type-aliases/ReviewNarrativeEntityTest.md) | -           |

## Variables

| Variable                                                    | Description |
| ----------------------------------------------------------- | ----------- |
| [reviewBundleKinds](variables/reviewBundleKinds.md)         | -           |
| [reviewNarrativesTable](variables/reviewNarrativesTable.md) | -           |
