# ops-tokens

```
Usage: ops-tokens [options] [command]

Create, list and revoke ops API tokens in this product's ops database.

Options:
  -h, --help        display help for command

Commands:
  create [options]  Mint a token. Prints the secret once; store it (e.g. in
                    1Password) immediately.
  list              List tokens (never shows secrets).
  revoke <id>       Revoke a token by id (permanent).
  help [command]    display help for command
```

## Subcommands

- [create](./ops-tokens/create.md)
- [list](./ops-tokens/list.md)
- [revoke](./ops-tokens/revoke.md)
