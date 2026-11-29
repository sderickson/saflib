# saf-drizzle squash

```
Usage: saf-drizzle squash [options]

Replace all migrations with one baseline from the current schema, and record the
squash so existing databases reconcile to it at startup. Only squash once every
database you keep is migrated to the latest migration.

Options:
  --migrations <dir>  Migrations folder (drizzle config `out`) (default:
                      "migrations")
  -h, --help          display help for command
```
