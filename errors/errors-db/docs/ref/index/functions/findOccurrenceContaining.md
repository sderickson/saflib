[**@saflib/errors-db**](../../index.md)

---

# Function: findOccurrenceContaining()

> **findOccurrenceContaining**(`dbKey`, `text`, `since`): [`FoundOccurrence`](../interfaces/FoundOccurrence.md) \| `null`

The newest occurrence since `since` whose message, fields or stack contain
`text` (a Diagnostics tag), matched literally, or null.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `text`    | `string` |
| `since`   | `Date`   |

## Returns

[`FoundOccurrence`](../interfaces/FoundOccurrence.md) \| `null`
