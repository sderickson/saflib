[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: useCommitPackage()

> **useCommitPackage**(`subdomain`, `hash`, `package_name`, `options?`): `UseQueryReturnType`\<\{ `package_detail`: \{ `commit_hash`: `string`; `db_inventory?`: \{ `entities`: `object`[]; \}; `directory`: `string`; `exports`: `object`[]; `layout_issues?`: `object`[]; `package_name`: `string`; `prod_lines`: `number`; `public_export_file_paths?`: `string`[]; `source_files`: `number`; `source_lines`: `number`; `spec_inventory?`: \{ `entities`: `object`[]; `package_directory?`: `string`; \}; `test_cases`: `object`[]; `test_files`: `number`; `test_lines`: `number`; \}; \} \| `null`, `TanstackError`\>

## Parameters

| Parameter               | Type                                                    |
| ----------------------- | ------------------------------------------------------- |
| `subdomain`             | `string`                                                |
| `hash`                  | `MaybeRefOrGetter`\<`string`\>                          |
| `package_name`          | `MaybeRefOrGetter`\<`string`\>                          |
| `options?`              | \{ `allowMissing?`: `MaybeRefOrGetter`\<`boolean`\>; \} |
| `options.allowMissing?` | `MaybeRefOrGetter`\<`boolean`\>                         |

## Returns

`UseQueryReturnType`\<\{ `package_detail`: \{ `commit_hash`: `string`; `db_inventory?`: \{ `entities`: `object`[]; \}; `directory`: `string`; `exports`: `object`[]; `layout_issues?`: `object`[]; `package_name`: `string`; `prod_lines`: `number`; `public_export_file_paths?`: `string`[]; `source_files`: `number`; `source_lines`: `number`; `spec_inventory?`: \{ `entities`: `object`[]; `package_directory?`: `string`; \}; `test_cases`: `object`[]; `test_files`: `number`; `test_lines`: `number`; \}; \} \| `null`, `TanstackError`\>
