[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsMetricsInstant()

> **useOpsMetricsInstant**(`query`): `UseQueryReturnType`\<\{ `metrics`: \{ `result`: `object`[]; `result_type`: `"string"` \| `"vector"` \| `"matrix"` \| `"scalar"`; \}; \}, `Error`\>

Instant PromQL (current value per series); disabled while the query is
empty. Unlike other queries, errors keep the server's message (e.g.
Prometheus's parse error): on this page it's what the admin needs.

## Parameters

| Parameter | Type              |
| --------- | ----------------- |
| `query`   | `Ref`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `metrics`: \{ `result`: `object`[]; `result_type`: `"string"` \| `"vector"` \| `"matrix"` \| `"scalar"`; \}; \}, `Error`\>
