[**@saflib/drizzle**](../../index.md)

---

# Function: pendingMigrations()

> **pendingMigrations**(`sqlite`, `migrationsFolder`): `string`[]

Migrations in the journal newer than the newest applied one. Empty for a
database with no migration history yet (a new database has nothing to save).

## Parameters

| Parameter          | Type       |
| ------------------ | ---------- |
| `sqlite`           | `Database` |
| `migrationsFolder` | `string`   |

## Returns

`string`[]
