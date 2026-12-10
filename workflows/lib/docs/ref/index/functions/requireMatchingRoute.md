[**@saflib/workflows**](../../index.md)

---

# Function: requireMatchingRoute()

> **requireMatchingRoute**(`input`): `void`

Handlers (`handlers/<group>/<op>.ts`) and SDK requests
(`requests/<group>/<op>.ts`) share their route's name
(`routes/<group>/<op>.yaml`), which the layout tests check. Throws, naming
the group's routes, when the spec beside the package has that group but not
that route. A group with no routes yet, or no spec beside the package,
isn't checked.

## Parameters

| Parameter          | Type                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `input`            | \{ `groupName`: `string`; `kind`: `"handler"` \| `"SDK request"`; `packageDir`: `string`; `targetName`: `string`; \} |
| `input.groupName`  | `string`                                                                                                             |
| `input.kind`       | `"handler"` \| `"SDK request"`                                                                                       |
| `input.packageDir` | `string`                                                                                                             |
| `input.targetName` | `string`                                                                                                             |

## Returns

`void`
