[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsHealth()

> **useOpsHealth**(`enabled?`): `UseQueryReturnType`\<\{ `health`: \{ `checked_at`: `string`; `checks`: `object`[]; `status`: `"ok"` \| `"warn"` \| `"fail"`; \}; \}, `TanstackError`\>

Every health check's latest result (runs them).

## Parameters

| Parameter  | Type               |
| ---------- | ------------------ |
| `enabled?` | `Ref`\<`boolean`\> |

## Returns

`UseQueryReturnType`\<\{ `health`: \{ `checked_at`: `string`; `checks`: `object`[]; `status`: `"ok"` \| `"warn"` \| `"fail"`; \}; \}, `TanstackError`\>
