[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useCommit()

> **useCommit**(`subdomain`, `hash`): `UseQueryReturnType`\<\{ `commit_detail`: \{ `commit`: \{ `analyzer_version`: `string`; `authored_at`: `string`; `computed_at`: `string`; `hash`: `string`; `message`: `string`; `parent_hashes`: `string`[]; `refs`: `object`[]; `status`: `"pending"` \| `"complete"` \| `"failed"`; \}; `exports`: `object`[]; `package_metrics`: `object`[]; `test_cases`: `object`[]; \}; \}, `TanstackError`\>

## Parameters

| Parameter   | Type                           |
| ----------- | ------------------------------ |
| `subdomain` | `string`                       |
| `hash`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `commit_detail`: \{ `commit`: \{ `analyzer_version`: `string`; `authored_at`: `string`; `computed_at`: `string`; `hash`: `string`; `message`: `string`; `parent_hashes`: `string`[]; `refs`: `object`[]; `status`: `"pending"` \| `"complete"` \| `"failed"`; \}; `exports`: `object`[]; `package_metrics`: `object`[]; `test_cases`: `object`[]; \}; \}, `TanstackError`\>
