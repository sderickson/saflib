[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsLogsQuery()

> **useOpsLogsQuery**(`sql`): `UseQueryReturnType`\<\{ `columns`: `string`[]; `duration_ms`: `number`; `rows`: `unknown`[][]; `truncated`: `boolean`; \}, `Error`\>

Read-only SQL over the logs DB (Analytics → Explore). A query, not a
mutation: it reads, and caching the last result per SQL is what we want.

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `sql`     | `Ref`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `columns`: `string`[]; `duration_ms`: `number`; `rows`: `unknown`[][]; `truncated`: `boolean`; \}, `Error`\>
