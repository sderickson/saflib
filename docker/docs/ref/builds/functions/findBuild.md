[**@saflib/docker**](../../index.md)

---

# Function: findBuild()

> **findBuild**(`builds`, `identifier`): [`Build`](../interfaces/Build.md) \| `undefined`

Resolves a user-supplied identifier — a build ref, or a bare package name
(meaning its `default` build) — to a build.

## Parameters

| Parameter    | Type                                |
| ------------ | ----------------------------------- |
| `builds`     | [`Build`](../interfaces/Build.md)[] |
| `identifier` | `string`                            |

## Returns

[`Build`](../interfaces/Build.md) \| `undefined`
