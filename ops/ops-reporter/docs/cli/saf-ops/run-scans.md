# saf-ops run-scans

```
Usage: saf-ops run-scans [options]

Run every security scan a scans.json lists (ZAP, testssl, nmap and Trivy in
Docker; the canary through Playwright) and report each to the ops API.

Options:
  --config <path>  The scans.json (a product's security/scans.json, or the
                   platform's)
  --only <kinds>   Run only these kinds, e.g. canary or zap,trivy
  --out <dir>      Where the tools write their reports (default ./scan-reports)
  --commit <sha>   The commit being scanned, recorded with each report
  --dry-run        Run the scans but print results instead of reporting them
  --exit-on-fail   Exit 1 when any scan fails (problems running or reporting
                   always do)
  -h, --help       display help for command
```
