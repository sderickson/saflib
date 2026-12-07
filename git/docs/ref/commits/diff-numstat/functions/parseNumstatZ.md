[**@saflib/git**](../../../index.md)

---

# Function: parseNumstatZ()

> **parseNumstatZ**(`stdout`): [`GitNumstat`](../interfaces/GitNumstat.md)[]

`-z` numstat: `added\tremoved\tpath\0`, or for a rename
`added\tremoved\t\0old\0new\0`.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `stdout`  | `string` |

## Returns

[`GitNumstat`](../interfaces/GitNumstat.md)[]
