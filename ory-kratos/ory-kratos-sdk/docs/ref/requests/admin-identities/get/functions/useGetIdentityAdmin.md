[**@saflib/ory-kratos-sdk**](../../../../index.md)

---

# Function: useGetIdentityAdmin()

> **useGetIdentityAdmin**(`id`): `UseQueryReturnType`\<\{ `active_sessions`: `number`; `identity`: `object` & `object`; `mfa_methods`: `string`[]; \}, `TanstackError`\>

One identity's full record (for an admin's detail view); idle while there's no id.

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `id`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`UseQueryReturnType`\<\{ `active_sessions`: `number`; `identity`: `object` & `object`; `mfa_methods`: `string`[]; \}, `TanstackError`\>
