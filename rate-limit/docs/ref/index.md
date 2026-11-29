**@saflib/rate-limit**

---

# @saflib/rate-limit

## Interfaces

| Interface                                                            | Description                                                                                                                                         |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [FixedWindowLimiter](interfaces/FixedWindowLimiter.md)               | -                                                                                                                                                   |
| [FixedWindowLimiterOptions](interfaces/FixedWindowLimiterOptions.md) | How many hits a key may make per window, and where counts live.                                                                                     |
| [RateLimitStore](interfaces/RateLimitStore.md)                       | Where window counts live. Synchronous on purpose: limits are checked on the request path, and both stores (memory, better-sqlite3) are synchronous. |
| [SqliteStoreOptions](interfaces/SqliteStoreOptions.md)               | Where a SQLite-backed limiter keeps its counts.                                                                                                     |

## Functions

| Function                                                          | Description                                                                                                                                                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createFixedWindowLimiter](functions/createFixedWindowLimiter.md) | Fixed windows aligned to multiples of `windowMs` (so every process agrees on where a window starts). A key can see up to 2× `limit` across a window boundary, the usual fixed-window trade for one counter per key. |
| [createMemoryStore](functions/createMemoryStore.md)               | Counts in this process only (tests, or limits a restart may reset).                                                                                                                                                 |
| [createSqliteStore](functions/createSqliteStore.md)               | Counts in a SQLite file: they survive restarts and deploys, and processes sharing the file share the counts. One upsert per hit (tens of µs).                                                                       |
