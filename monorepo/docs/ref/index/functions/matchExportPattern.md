[**@saflib/monorepo**](../../index.md)

---

# Function: matchExportPattern()

> **matchExportPattern**(`importKey`, `patternKey`, `patternTarget`): `string` \| `null`

Match a Node.js package.json `exports` subpath pattern.

Node allows **one** `*` per pattern key and target. The `*` is string
substitution: the capture may include `/` (nested subpaths).

## Parameters

| Parameter       | Type     |
| --------------- | -------- |
| `importKey`     | `string` |
| `patternKey`    | `string` |
| `patternTarget` | `string` |

## Returns

`string` \| `null`

## See

https://nodejs.org/api/packages.html#subpath-patterns
