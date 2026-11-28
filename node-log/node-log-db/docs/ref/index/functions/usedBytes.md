[**@saflib/node-log-db**](../../index.md)

---

# Function: usedBytes()

> **usedBytes**(`dbKey`): `number`

Bytes in use: pages minus free pages. Deleting rows frees pages for reuse
without shrinking the file, so this (not the file size) is what the cap
measures.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |

## Returns

`number`
