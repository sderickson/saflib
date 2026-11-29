[**@saflib/new-workflows**](../../index.md)

---

# Function: makeLineReplace()

> **makeLineReplace**(`contextArg`): (`line`) => `string`

Builds a `lineReplace` function for `CopyStepInput` from a context
object (camelCase keys -> kebab-case-ish values): finds `__variables__`
(in kebab/snake/Pascal/camel/SNAKE case variants) and substitutes them.

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `contextArg` | `object` |

## Returns

(`line`) => `string`
