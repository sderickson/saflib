[**@saflib/review**](../../index.md)

---

# branch/types

## Interfaces

| Interface                                                | Description                                                            |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| [BranchReview](interfaces/BranchReview.md)               | -                                                                      |
| [BranchReviewPackage](interfaces/BranchReviewPackage.md) | -                                                                      |
| [ReviewBehavior](interfaces/ReviewBehavior.md)           | A test covering an export, and whether the branch added or removed it. |
| [ReviewChangeCounts](interfaces/ReviewChangeCounts.md)   | -                                                                      |
| [ReviewCommit](interfaces/ReviewCommit.md)               | One commit on the branch.                                              |
| [ReviewFile](interfaces/ReviewFile.md)                   | -                                                                      |
| [ReviewItem](interfaces/ReviewItem.md)                   | -                                                                      |
| [ReviewItemSide](interfaces/ReviewItemSide.md)           | One side (base or head) of an item.                                    |
| [ReviewPackage](interfaces/ReviewPackage.md)             | -                                                                      |
| [ReviewRef](interfaces/ReviewRef.md)                     | -                                                                      |

## Type Aliases

| Type Alias                                       | Description                                                                                                                                  |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| [ReviewChange](type-aliases/ReviewChange.md)     | The branch review: what a branch added, changed, removed and moved, per package, computed from the code (see saflib/plans/branch-review.md). |
| [ReviewItemKind](type-aliases/ReviewItemKind.md) | -                                                                                                                                            |
| [ReviewSection](type-aliases/ReviewSection.md)   | Where an item shows on a package page.                                                                                                       |
