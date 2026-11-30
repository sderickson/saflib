# saf-ops

```
Usage: saf-ops [options] [command]

Report security scan results to a SAF product's ops API.

Options:
  -h, --help             display help for command

Commands:
  report-scan [options]  Parse a security tool's output and report it to the ops
                         API (SAF_OPS_URL, with SAF_OPS_TOKEN holding
                         ops:report).
  run-scans [options]    Run every security scan a scans.json lists (ZAP,
                         testssl, nmap and Trivy in Docker; the canary through
                         Playwright) and report each to the ops API.
  help [command]         display help for command
```

## Subcommands

- [report-scan](./saf-ops/report-scan.md)
- [run-scans](./saf-ops/run-scans.md)
