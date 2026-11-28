[**@saflib/ops-http**](../../index.md)

---

# Interface: BackupDatabase

A SQLite database to back up.

## Properties

### name

> **name**: `string`

Short, stable name, e.g. `main`, `kratos`, `audit`.

---

### path

> **path**: `string` \| (() => `string` \| `null`)

The live SQLite file (or a function, for paths known only at runtime; null skips it).
