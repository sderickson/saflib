# Overview

`@saflib/ops-reporter` is what a scan runner uses to report security scans to a SAF product: the `saf-ops` CLI and the parsers behind it. It turns a tool's output into findings and a status, and posts the result to the product's [`POST /ops/security-scans`](../../docs/01-overview.md#security-scans). It doesn't depend on the ops server, so a runner only installs this.

## Reporting a scan

Run the tool, then report its output:

```bash
trivy image --format json --output trivy.json registry.example.com/app:latest
npm exec saf-ops -- report-scan --kind trivy --target app --file trivy.json --image-digest "$DIGEST"

nmap -Pn -p- -oX nmap.xml vm-1.example.com
npm exec saf-ops -- report-scan --kind nmap --target vm-1 --file nmap.xml --allowed-ports 22,80,443
```

It needs `SAF_OPS_URL` (the product's API origin, e.g. `https://api.example.com`) and `SAF_OPS_TOKEN` (an ops token whose only scope is `ops:report`, made on the admin's Ops tokens page). `--dry-run` prints the report instead of posting it, and needs neither. The command exits 0 once the report is posted, whatever the scan found, so a scan doesn't block the job; add `--exit-on-fail` to exit 1 on a failed scan. It exits 1 if the report can't be posted.

## How each tool is judged

- **Trivy** (`--format json`): each vulnerability is a finding, `fixable` when Trivy knows a fixed version. On the product's own images, a fixable high or critical finding fails the scan and an unfixable one warns. Pass `--no-strict` for vendor images, where high and critical findings only warn.
- **nmap** (`-oX`): each open port is a finding. Ports in `--allowed-ports` (`22` means TCP; write `53/udp` for UDP) are `info`; any other open port is `high` and fails the scan. A host that didn't respond warns, since nothing about it was seen.

A report carries at most 200 findings, worst first; its `summary` counts all of them.

The parsers are in [`lib/`](./ref/index.md) for runners that call them directly.
