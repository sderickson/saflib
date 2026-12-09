[**@saflib/base-ops**](../index.md)

---

# Function: enableBasePreMigrationBackups()

> **enableBasePreMigrationBackups**(): () => `void`

Snapshot each database before migrations run on it (the backup schedule
uploads them as `pre-migration` backups). Call first thing at startup,
before any database connects.

## Returns

() => `void`
