[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: usePreviewWorkflowRunDiffMutation()

> **usePreviewWorkflowRunDiffMutation**(): `UseMutationReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowRunDiffVariables`](../interfaces/PreviewWorkflowRunDiffVariables.md), `unknown`, `MutationResult`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowRunDiffVariables`](../interfaces/PreviewWorkflowRunDiffVariables.md), `unknown`\>\>

Computes what the run's workflow would change, as a diff against the
repo's current commit (or, via `baseRunIds`, chained onto other runs'
own hypothetical results) — see `preview-diff.ts` (dev-site-http). A
mutation, not a query: triggered on demand (a button click), and each
call does real (if cheap, dangling-object) git work server-side, so it
shouldn't run automatically or get silently refetched.

## Returns

`UseMutationReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowRunDiffVariables`](../interfaces/PreviewWorkflowRunDiffVariables.md), `unknown`, `MutationResult`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowRunDiffVariables`](../interfaces/PreviewWorkflowRunDiffVariables.md), `unknown`\>\>
