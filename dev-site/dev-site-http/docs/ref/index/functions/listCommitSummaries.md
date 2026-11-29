[**@saflib/dev-site-http**](../../index.md)

---

# Function: listCommitSummaries()

> **listCommitSummaries**(`dbKey`, `params?`): `Promise`\<`ReturnsError`\<\{ `commits`: `object`[]; `next_cursor`: `string` \| `null`; \}, `AnalyzedCommitNotFoundError`\>\>

## Parameters

| Parameter        | Type                                           |
| ---------------- | ---------------------------------------------- |
| `dbKey`          | `symbol`                                       |
| `params?`        | \{ `cursor?`: `string`; `limit?`: `number`; \} |
| `params.cursor?` | `string`                                       |
| `params.limit?`  | `number`                                       |

## Returns

`Promise`\<`ReturnsError`\<\{ `commits`: `object`[]; `next_cursor`: `string` \| `null`; \}, `AnalyzedCommitNotFoundError`\>\>
