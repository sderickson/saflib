[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useListAdminLogs()

> **useListAdminLogs**(`filters`, `live?`): `UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `logs`: `object`[]; `next_cursor`: `string`; \}, `string`\>, `TanstackError`\>

Persisted logs, newest first, a page at a time (`fetchNextPage`).

## Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `filters` | `Ref`\<[`AdminLogFilters`](../interfaces/AdminLogFilters.md)\> |
| `live?`   | `Ref`\<`boolean`\>                                             |

## Returns

`UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `logs`: `object`[]; `next_cursor`: `string`; \}, `string`\>, `TanstackError`\>
