[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsMetricsRange()

> **useOpsMetricsRange**(`query`, `hours`, `enabled?`): `UseQueryReturnType`\<\{ `metrics`: \{ `result`: `object`[]; `result_type`: `"string"` \| `"vector"` \| `"matrix"` \| `"scalar"`; \}; \}, `TanstackError`\>

A PromQL range query over the last `hours` (about 120 points).

## Parameters

| Parameter  | Type               |
| ---------- | ------------------ |
| `query`    | `Ref`\<`string`\>  |
| `hours`    | `Ref`\<`number`\>  |
| `enabled?` | `Ref`\<`boolean`\> |

## Returns

`UseQueryReturnType`\<\{ `metrics`: \{ `result`: `object`[]; `result_type`: `"string"` \| `"vector"` \| `"matrix"` \| `"scalar"`; \}; \}, `TanstackError`\>
