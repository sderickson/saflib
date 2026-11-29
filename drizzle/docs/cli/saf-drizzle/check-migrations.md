# saf-drizzle check-migrations

```
Usage: saf-drizzle check-migrations [options]

Warn about migrations the previous release's code may not survive (drops,
renames, NOT NULL columns without a default, table rebuilds): blue-green deploys
migrate while the old version still serves. Checks the newest migration unless
told otherwise. A migration that breaks compatibility on purpose says so with
"-- saf: contract".

Options:
  --migrations <dir>  Migrations folder (drizzle config `out`) (default:
                      "migrations")
  --since <ref>       Check migrations added since this git ref (e.g.
                      origin/main)
  --all               Check every migration
  --strict            Exit non-zero when there are warnings
  -h, --help          display help for command
```
