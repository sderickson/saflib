[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useCommitDiff()

> **useCommitDiff**(`subdomain`, `from_hash`, `to_hash`): `UseQueryReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; \}, `TanstackError`\>

## Parameters

| Parameter   | Type                           |
| ----------- | ------------------------------ |
| `subdomain` | `string`                       |
| `from_hash` | `MaybeRefOrGetter`\<`string`\> |
| `to_hash`   | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `commit_diff`: \{ `db_schemas`: \{ `columns`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `tables`: \{ `added`: `object`[]; `removed`: `object`[]; \}; \}; `exports`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `from_hash`: `string`; `package_metrics`: \{ `added`: `object`[]; `changed`: `object`[]; `removed`: `object`[]; \}; `test_cases`: \{ `added`: `object`[]; `removed`: `object`[]; \}; `to_hash`: `string`; \}; \}, `TanstackError`\>
