[**@saflib/jobs-sdk**](../../index.md)

---

# Function: useListJobs()

> **useListJobs**(`filters?`, `options?`): `UseQueryReturnType`\<\{ `jobs`: `object`[]; \}, `TanstackError`\>

Jobs matching `filters`; refetches when they change, and waits while `enabled` is false.

## Parameters

| Parameter          | Type                                                                                                                                                                                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `filters?`         | `MaybeRefOrGetter`\<\{ `created_after?`: `string`; `created_before?`: `string`; `limit?`: `number`; `offset?`: `number`; `operation_id?`: `string`; `original_request_id?`: `string`; `status?`: `"pending"` \| `"running"` \| `"retrying"` \| `"succeeded"` \| `"dead"` \| `"cancelled"`; `user_id?`: `string`; \}\> |
| `options?`         | \{ `enabled?`: `MaybeRefOrGetter`\<`boolean`\>; \}                                                                                                                                                                                                                                                                    |
| `options.enabled?` | `MaybeRefOrGetter`\<`boolean`\>                                                                                                                                                                                                                                                                                       |

## Returns

`UseQueryReturnType`\<\{ `jobs`: `object`[]; \}, `TanstackError`\>
