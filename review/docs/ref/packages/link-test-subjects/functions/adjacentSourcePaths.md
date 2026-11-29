[**@saflib/review**](../../../index.md)

---

# Function: adjacentSourcePaths()

> **adjacentSourcePaths**(`testFilePath`): `string`[]

Map `foo.test.ts` / `foo.spec.tsx` → candidate sibling implementation paths
(`foo.ts`, `foo.tsx`, …). Returns [] when the path is not a conventional test file.

## Parameters

| Parameter      | Type     |
| -------------- | -------- |
| `testFilePath` | `string` |

## Returns

`string`[]
