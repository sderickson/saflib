[**@saflib/rate-limit**](../index.md)

---

# Function: createSqliteStore()

> **createSqliteStore**(`options`): [`RateLimitStore`](../interfaces/RateLimitStore.md)

Counts in a SQLite file: they survive restarts and deploys, and processes
sharing the file share the counts. One upsert per hit (tens of µs).

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `options` | [`SqliteStoreOptions`](../interfaces/SqliteStoreOptions.md) |

## Returns

[`RateLimitStore`](../interfaces/RateLimitStore.md)
