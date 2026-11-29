[**@saflib/imports**](../../../../index.md)

---

# Function: findPackageCycles()

> **findPackageCycles**(`graph`): `string`[][]

Strongly connected components with more than one package (or a self-loop),
each sorted by name. Unlike enumerating individual cycles, the result does
not depend on traversal order, so baseline keys stay stable as edges change.

## Parameters

| Parameter | Type                                 |
| --------- | ------------------------------------ |
| `graph`   | `Map`\<`string`, `Set`\<`string`\>\> |

## Returns

`string`[][]
