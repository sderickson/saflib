[**@saflib/rate-limit**](../index.md)

---

# Interface: SqliteStoreOptions

Where a SQLite-backed limiter keeps its counts.

## Properties

### name

> **name**: `string`

Separates limiters sharing one file, e.g. `product-events:ip`.

---

### path

> **path**: `string`

SQLite file. Put it on the shared data volume so every process (and blue/green) shares counts.
