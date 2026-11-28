# saf-dev-site scan

```
Usage: saf-dev-site scan [options]

Ingest mainline commits newest-first from tip (plus feature-branch tips when
--limit is unset).

Options:
  --repo-root <path>     Git repository root to analyze
  --product-root <path>  Path prefix within the repo (e.g. product)
  --main-ref <ref>       Main branch ref
  --db <path>            SQLite file path (created if missing; scan refuses if
                         Docker api holds the shared dev-site DB)
  --limit <n>            Max new commits to analyze this run (newest unanalyzed
                         first)
  --recompute-issues     Backfill/refresh package_issue_stats for
                         already-analyzed commits (skips ingest)
  --force                With --recompute-issues, replace existing issue stats
  --commit <hash>        With --recompute-issues, only this analyzed commit;
                         otherwise scan only this hash
  -h, --help             display help for command
```
