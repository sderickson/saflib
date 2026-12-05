# saf-env generate

```
Usage: saf-env generate [options]

Generate env.ts. Pass --combined to also generate env.schema.combined.json.

Options:
  -c, --combined      Whether to export the combined schema as well.
  --refresh-combined  Also rewrite every env.schema.combined.json in the
                      monorepo whose content changed (the services that combine
                      this package's schema).
  -h, --help          display help for command
```
