[**@saflib/errors-db**](../../index.md)

---

# Function: recordOccurrence()

> **recordOccurrence**(`dbKey`, `input`): [`RecordOccurrenceResult`](../interfaces/RecordOccurrenceResult.md)

Record one occurrence: redact it, find or create its issue, apply status
transitions (resolved → regressed; expired ignore → open), keep the newest
occurrences, and bump the hourly count. Synchronous (one transaction) so
error collectors can call it inline. Never logs.

## Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                          |
| `input`   | [`RecordOccurrenceInput`](../interfaces/RecordOccurrenceInput.md) |

## Returns

[`RecordOccurrenceResult`](../interfaces/RecordOccurrenceResult.md)
