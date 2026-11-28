# saf-drizzle

```
Usage: saf-drizzle [options] [command]

Drizzle migration tools. Run from a db package (where drizzle.config.ts is).

Options:
  -h, --help                  display help for command

Commands:
  squash [options]            Replace all migrations with one baseline from the
                              current schema, and record the squash so existing
                              databases reconcile to it at startup. Only squash
                              once every database you keep is migrated to the
                              latest migration.
  check-migrations [options]  Warn about migrations the previous release's code
                              may not survive (drops, renames, NOT NULL columns
                              without a default, table rebuilds): blue-green
                              deploys migrate while the old version still
                              serves. Checks the newest migration unless told
                              otherwise. A migration that breaks compatibility
                              on purpose says so with "-- saf: contract".
  help [command]              display help for command
```

## Subcommands

- [squash](./saf-drizzle/squash.md)
- [check-migrations](./saf-drizzle/check-migrations.md)
