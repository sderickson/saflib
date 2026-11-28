# saf-dev-site issues

```
Usage: saf-dev-site issues [options] [hash]

List Spec Issues for a package (dead code = exports with no non-test importers).
Default: analyzed DB at HEAD. Pass --workdir to scan the live tree (no DB /
commit).

Arguments:
  hash                   Commit hash (default: HEAD; ignored with --workdir)

Options:
  -p, --package <name>   Package name (e.g. @acme/form-artifacts)
  --workdir              Analyze the working tree (no sqlite / no scan)
                         (default: false)
  --repo-root <path>     Git repository root (default: cwd / DEV_SITE_REPO_ROOT)
  --product-root <path>  Path prefix within the repo (default:
                         DEV_SITE_PRODUCT_ROOT or whole repo)
  --main-ref <ref>       Main branch ref (default: main / DEV_SITE_MAIN_REF)
  --db <path>            SQLite file path (default: DEV_SITE_DB_PATH or library
                         default; opens read-only; ignored with --workdir)
  --json                 Print machine-readable JSON (default: false)
  -h, --help             display help for command
```
