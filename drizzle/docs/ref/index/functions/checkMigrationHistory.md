[**@saflib/drizzle**](../../index.md)

---

# Function: checkMigrationHistory()

> **checkMigrationHistory**(`sqlite`, `migrationsFolder`, `log?`): `boolean`

Checks `__drizzle_migrations` against the migrations folder before `migrate()`.

- Applied migrations all in the journal: fine; drizzle applies what is pending.
- Applied migrations missing from the journal that a recorded squash (`meta/squash.json`)
  replaced, with every replaced migration applied: rewrites history to the squash
  baseline, so the baseline SQL is not re-run on an existing schema. Returns true.
- Any other applied migration missing from the journal (e.g. the database was migrated
  by another branch), or a pending migration older than the newest applied one (drizzle
  would silently skip it): throws [MigrationHistoryError](../classes/MigrationHistoryError.md).

## Parameters

| Parameter          | Type                     |
| ------------------ | ------------------------ |
| `sqlite`           | `Database`               |
| `migrationsFolder` | `string`                 |
| `log?`             | `MigrationHistoryLogger` |

## Returns

`boolean`
