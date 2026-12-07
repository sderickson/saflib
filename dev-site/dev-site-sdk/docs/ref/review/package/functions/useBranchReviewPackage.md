[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useBranchReviewPackage()

> **useBranchReviewPackage**(`subdomain`, `base`, `head`, `packageName`, `repo?`): `UseQueryReturnType`\<\{ `review_package`: \{ `files`: `object`[]; `items`: `object`[]; `package`: \{ `change`: `"added"` \| `"removed"` \| `"changed"`; `counts`: \{ `behaviors`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `data_model`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `dependencies`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `docs`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `interface`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `internals`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; \}; `description`: `string` \| `null`; `directory`: `string`; `doc_findings`: `string`[]; `files`: \{ `added_lines`: `number`; `changed`: `number`; `removed_lines`: `number`; \}; `kind`: `string`; `package_name`: `string`; `symbol_doc_findings`: `number`; `used_by_base`: `boolean` \| `null`; `violations`: `number`; \}; \}; \}, `TanstackError`\>

Every change item and changed file for one package in the branch review.

## Parameters

| Parameter     | Type                                     | Default value |
| ------------- | ---------------------------------------- | ------------- |
| `subdomain`   | `string`                                 | `undefined`   |
| `base`        | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `head`        | `MaybeRefOrGetter`\<`string`\>           | `undefined`   |
| `packageName` | `MaybeRefOrGetter`\<`string` \| `null`\> | `undefined`   |
| `repo?`       | `MaybeRefOrGetter`\<`string` \| `null`\> | `null`        |

## Returns

`UseQueryReturnType`\<\{ `review_package`: \{ `files`: `object`[]; `items`: `object`[]; `package`: \{ `change`: `"added"` \| `"removed"` \| `"changed"`; `counts`: \{ `behaviors`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `data_model`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `dependencies`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `docs`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `interface`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; `internals`: \{ `added`: `number`; `changed`: `number`; `moved`: `number`; `removed`: `number`; \}; \}; `description`: `string` \| `null`; `directory`: `string`; `doc_findings`: `string`[]; `files`: \{ `added_lines`: `number`; `changed`: `number`; `removed_lines`: `number`; \}; `kind`: `string`; `package_name`: `string`; `symbol_doc_findings`: `number`; `used_by_base`: `boolean` \| `null`; `violations`: `number`; \}; \}; \}, `TanstackError`\>
