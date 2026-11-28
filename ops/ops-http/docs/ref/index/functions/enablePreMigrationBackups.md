[**@saflib/ops-http**](../../index.md)

---

# Function: enablePreMigrationBackups()

> **enablePreMigrationBackups**(`dir`): () => `void`

Before migrations run on an existing database, snapshot it (VACUUM INTO,
on its own connection, in a second or so) into `dir`. The backup schedule
later checks, uploads and records each snapshot as a `pre-migration`
backup. Call at startup, before databases connect.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dir`     | `string` |

## Returns

() => `void`
