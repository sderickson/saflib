[**@saflib/base-clients-common**](../../../index.md)

---

# Function: useRequireAuth()

> **useRequireAuth**(`required`): `object`

When `required` is true, sends the user to login (with `return_to`) once the
session resolves unauthenticated.

## Parameters

| Parameter  | Type                            |
| ---------- | ------------------------------- |
| `required` | `MaybeRefOrGetter`\<`boolean`\> |

## Returns

`object`

### session

> **session**: `Ref`\<`Session`, `Session`\> \| `Ref`\<`undefined`, `undefined`\>

### status

> **status**: `Ref`\<`"error"`, `"error"`\> \| `Ref`\<`"success"`, `"success"`\> \| `Ref`\<`"pending"`, `"pending"`\>
