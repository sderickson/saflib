[**@saflib/ops-sdk**](../../../../index.md)

---

# Function: useListLogGroups()

> **useListLogGroups**(`filters`, `live?`): `UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `groups`: `object`[]; `next_cursor`: `string`; \}, `string`\>, `TanstackError`\>

Log lines grouped by request, job, cron tick or process, newest first.

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `filters` | `Ref`\<[`AdminLogFilters`](../../list/interfaces/AdminLogFilters.md)\> |
| `live?`   | `Ref`\<`boolean`\>                                                     |

## Returns

`UseInfiniteQueryReturnType`\<`InfiniteData`\<\{ `groups`: `object`[]; `next_cursor`: `string`; \}, `string`\>, `TanstackError`\>
