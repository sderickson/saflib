[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: usePreviewWorkflowDiffMutation()

> **usePreviewWorkflowDiffMutation**(): `UseMutationReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowDiffVariables`](../interfaces/PreviewWorkflowDiffVariables.md), `unknown`, `MutationResult`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowDiffVariables`](../interfaces/PreviewWorkflowDiffVariables.md), `unknown`\>\>

Same as usePreviewWorkflowRunDiffMutation, but for a workflow
that's never been run at all — no run needs to exist first. See
`preview-workflow-diff.ts` (dev-site-http).

## Returns

`UseMutationReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowDiffVariables`](../interfaces/PreviewWorkflowDiffVariables.md), `unknown`, `MutationResult`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; `entries`: `object`[]; \}, `TanstackError`, [`PreviewWorkflowDiffVariables`](../interfaces/PreviewWorkflowDiffVariables.md), `unknown`\>\>
