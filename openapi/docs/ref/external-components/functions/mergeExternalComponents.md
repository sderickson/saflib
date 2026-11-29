[**@saflib/openapi**](../../index.md)

---

# Function: mergeExternalComponents()

> **mergeExternalComponents**\<`T`\>(`bundle`, `owners`): `T`

Restores components a bundle omitted, taking each from the complete document
of the package that owns it. The result is the full document the bundle was
generated from.

## Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

## Parameters

| Parameter | Type                            |
| --------- | ------------------------------- |
| `bundle`  | `T`                             |
| `owners`  | `Record`\<`string`, `unknown`\> |

## Returns

`T`
