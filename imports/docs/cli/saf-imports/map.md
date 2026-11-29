# saf-imports map

```
Usage: saf-imports map [options]

Show the product's packages by layer and feature with their dependencies;
--package <name> for one package's imports, users and code by directory

Options:
  --root <dir>      Monorepo root (default: auto-detect from cwd)
  --package <name>  Detail for one package (full name, name without scope, or
                    suffix)
  --depth <n>       Directory depth for --package's code breakdown (default:
                    "2")
  --json            Print the product map as JSON
  -h, --help        display help for command
```
