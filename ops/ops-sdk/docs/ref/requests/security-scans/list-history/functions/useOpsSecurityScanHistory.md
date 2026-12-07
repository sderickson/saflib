[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useOpsSecurityScanHistory()

> **useOpsSecurityScanHistory**(`scan`): `UseQueryReturnType`\<\{ `scans`: `object`[]; \}, `TanstackError`\>

One scan's past reports, newest first; fetched once `scan` is set.

## Parameters

| Parameter | Type                                                 |
| --------- | ---------------------------------------------------- |
| `scan`    | `Ref`\<\{ `kind`: `string`; `target`: `string`; \}\> |

## Returns

`UseQueryReturnType`\<\{ `scans`: `object`[]; \}, `TanstackError`\>
