# saf-dev-site check

```
Usage: saf-dev-site check [options]

Check a branch against its fork point: docs that didn't keep up with public
interface changes, and public code the template (base) never uses. --strict
exits 1 on doc gaps.

Options:
  --base <ref>           Base ref (default: the main ref)
  --head <ref>           Head ref (default: "HEAD")
  --repo-root <path>     Repo root (default: cwd or DEV_SITE_REPO_ROOT)
  --product-root <path>  Product root within the repo
  --main-ref <ref>       Main branch ref
  --db <path>            Dev-site sqlite path (parse cache)
  --strict               Exit 1 when there are doc gaps
  -h, --help             display help for command
```
