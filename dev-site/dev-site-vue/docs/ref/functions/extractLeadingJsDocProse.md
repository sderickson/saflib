[**@saflib/dev-site-vue**](../index.md)

---

# Function: extractLeadingJsDocProse()

> **extractLeadingJsDocProse**(`source`, `maxLen?`): `string`

Leading file-scope `/** ... */` only — must be the first non-trivial thing in
the file (after BOM / shebang / `"use strict"` / blanks). Ignores JSDoc on
later imports, types, or exports.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `source`  | `string` |
| `maxLen?` | `number` |

## Returns

`string`
