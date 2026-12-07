[**@saflib/ory-kratos-sdk**](../../../../index.md)

---

# Function: useIdentity()

> **useIdentity**(`id`): `object`

The identity for a user id, looked up in batches and cached per id.
`identity` is `null` once loaded when no such identity exists.

## Parameters

| Parameter | Type                           |
| --------- | ------------------------------ |
| `id`      | `MaybeRefOrGetter`\<`string`\> |

## Returns

`object`

### identity

> **identity**: `ComputedRef`\<\{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string`; `id`: `string`; `name`: `string`; `org`: `string`; `role`: `string`; `state`: `string`; `verified`: `boolean`; \}\>

### isPerson

> **isPerson**: `ComputedRef`\<`boolean`\>

### loading

> **loading**: `ComputedRef`\<`boolean`\>

### notFound

> **notFound**: `ComputedRef`\<`boolean`\>

### query

> **query**: `UseQueryReturnType`\<\{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string`; `id`: `string`; `name`: `string`; `org`: `string`; `role`: `string`; `state`: `string`; `verified`: `boolean`; \}, `TanstackError`\>
