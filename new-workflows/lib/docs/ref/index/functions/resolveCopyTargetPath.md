[**@saflib/new-workflows**](../../index.md)

---

# Function: resolveCopyTargetPath()

> **resolveCopyTargetPath**(`sourcePath`, `sharedPrefix`, `targetDir`, `name`, `lineReplace`, `basenameOverride?`): `string`

Absolute destination path a template source would be written to under
`targetDir` — same naming rules as [runCopyStep](../variables/runCopyStep.md), without I/O.
Used by workflow preview to materialize/stage only the handful of files
a copy touches, not the entire `targetDir` package tree.

## Parameters

| Parameter           | Type                                  |
| ------------------- | ------------------------------------- |
| `sourcePath`        | `string`                              |
| `sharedPrefix`      | `string`                              |
| `targetDir`         | `string`                              |
| `name`              | `string` \| `undefined`               |
| `lineReplace`       | ((`line`) => `string`) \| `undefined` |
| `basenameOverride?` | `string`                              |

## Returns

`string`
