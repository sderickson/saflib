[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useListOpsAlerts()

> **useListOpsAlerts**(`view`): `UseQueryReturnType`\<\{ `alerts`: `object`[]; \}, `TanstackError`\>

Firing alerts, or everything active since `since` when `all` is set.

## Parameters

| Parameter | Type                                                               |
| --------- | ------------------------------------------------------------------ |
| `view`    | `Readonly`\<`Ref`\<\{ `all`: `boolean`; `since?`: `string`; \}\>\> |

## Returns

`UseQueryReturnType`\<\{ `alerts`: `object`[]; \}, `TanstackError`\>
