# ops-tokens create

```
Usage: ops-tokens create [options]

Mint a token. Prints the secret once; store it (e.g. in 1Password) immediately.

Options:
  --name <name>             label, e.g. 'maintenance agent (GitHub Actions)'
  --scope <scope...>        scopes to grant (choices: "ops:read", "ops:triage",
                            "ops:alerts-ingest", "ops:exchange", "ops:query",
                            "ops:report", "ops:logs-ingest", "ops:support",
                            default: ["ops:read"])
  --expires-in-days <days>  expire after this many days
  -h, --help                display help for command
```
