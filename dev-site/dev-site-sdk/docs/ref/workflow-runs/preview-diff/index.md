[**@saflib/dev-site-sdk**](../../index.md)

---

# workflow-runs/preview-diff

## Interfaces

| Interface                                                                        | Description |
| -------------------------------------------------------------------------------- | ----------- |
| [PreviewWorkflowRunDiffVariables](interfaces/PreviewWorkflowRunDiffVariables.md) | -           |

## Functions

| Function                                                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [usePreviewWorkflowRunDiffMutation](functions/usePreviewWorkflowRunDiffMutation.md) | Computes what the run's workflow would change, as a diff against the repo's current commit (or, via `baseRunIds`, chained onto other runs' own hypothetical results) — see `preview-diff.ts` (dev-site-http). A mutation, not a query: triggered on demand (a button click), and each call does real (if cheap, dangling-object) git work server-side, so it shouldn't run automatically or get silently refetched. |
