# Overview

`@saflib/ops-reporter` is what a scan runner uses to report security scans to a SAF product: the `saf-ops` CLI and the parsers behind it. It turns a tool's output into findings and a status, and posts the result to the product's [`POST /ops/security-scans`](../../docs/01-overview.md#security-scans). It doesn't depend on the ops server, so a runner only installs this.

## Running a product's scans

`saf-ops run-scans` runs every scan a `scans.json` lists and reports each result. It needs only Node and Docker: each tool runs from a pinned image (ZAP, testssl.sh, Trivy, nmap), and the canary through the product's own Playwright suite. CI schedules it today; any machine can run the same command.

```bash
npm exec saf-ops -- run-scans --config deploy/security/scans.json            # the server's: nmap, testssl, its images
npm exec saf-ops -- run-scans --config acme/security/scans.json --only zap,trivy
npm exec saf-ops -- run-scans --config acme/security/scans.json --only canary # daily
```

New products get both files from the template, filled in with their domain:

- **A product's `security/scans.json`:** its public hosts for ZAP, each with a rules file (`security/zap/*.tsv`, ZAP's `-c` format: for alerts ZAP gets wrong, saying why; accept real risks by acknowledging them in the admin instead); the compose files Trivy reads its images from, with `strictPrefixes` marking the product's own images (the rest are vendor images, scanned non-strictly; each is reported as the image without its tag, so a version bump updates the same scan) and an optional `ignoreFile` (a `.trivyignore`; give each entry an `exp:` date so it gets another look); and the canary.
- **The platform deploy's `security/scans.json`:** the VM for nmap, with its allowed ports; the hosts testssl checks; the server's own images. These scan the server, so `report` lists every product on it, each with the env var holding its token. Add one when you add a product.

`report` entries name the env var that holds each product's `ops:report` token (`SAF_OPS_TOKEN_ACME`, say), so one runner can report to several products. One scan failing to run doesn't stop the others; the command exits 1 if any couldn't run or be reported (and, with `--exit-on-fail`, if any failed). `--dry-run` runs the scans and prints the results without reporting them. The tools' reports stay in `--out` (default `./scan-reports`) for anyone who wants the full output.

## Reporting a scan

To report one tool's output yourself, run the tool, then report it:

```bash
trivy image --format json --output trivy.json registry.example.com/app:latest
npm exec saf-ops -- report-scan --kind trivy --target registry.example.com/app --image registry.example.com/app:latest --file trivy.json --image-digest "$DIGEST"

nmap -Pn -p- -oX nmap.xml vm-1.example.com
npm exec saf-ops -- report-scan --kind nmap --target vm-1 --file nmap.xml --allowed-ports 22,80,443

zap-baseline.py -t https://app.example.com/ -J zap.json -c zap-rules.tsv
npm exec saf-ops -- report-scan --kind zap --target app.example.com --file zap.json --zap-rules zap-rules.tsv

testssl.sh --jsonfile testssl.json https://app.example.com
npm exec saf-ops -- report-scan --kind testssl --target app.example.com --file testssl.json

npx playwright test --config test/playwright.canary.config.ts --reporter=json > canary.json
npm exec saf-ops -- report-scan --kind canary --target production --file canary.json
```

It needs `SAF_OPS_URL` (the product's API origin, e.g. `https://api.example.com`) and `SAF_OPS_TOKEN` (an ops token whose only scope is `ops:report`, made on the admin's Ops tokens page). `--dry-run` prints the report instead of posting it, and needs neither. The command exits 0 once the report is posted, whatever the scan found, so a scan doesn't block the job; add `--exit-on-fail` to exit 1 on a failed scan. It exits 1 if the report can't be posted.

## How each tool is judged

- **Trivy** (`--format json`): each vulnerability is a finding, `fixable` when Trivy knows a fixed version, and so is each secret found in the image (`--scanners vuln,secret`, which `run-scans` uses), which counts as fixable; the secret itself is never copied into the report. On the product's own images, a fixable high or critical finding fails the scan and an unfixable one warns. Pass `--no-strict` for vendor images, where high and critical findings only warn.
- **nmap** (`-oX`): each open port is a finding. Ports in `--allowed-ports` (`22` means TCP; write `53/udp` for UDP) are `info`; any other open port is `high` and fails the scan. A host that didn't respond warns, since nothing about it was seen.
- **ZAP baseline** (`-J`): each alert is a finding at its risk. ZAP's JSON keeps alerts the rules file ignores, so pass the same file with `--zap-rules`: `IGNORE` drops an alert, `INFO` records it as info, `WARN` caps it at a warning, `FAIL` fails the scan, and `OUTOFSCOPE` lines (`*` or rule ids, then a URL regex matched from the start) drop alerts seen only on those URLs. Otherwise a high or medium alert fails, a low one warns, and informational ones pass.
- **testssl.sh** (`--jsonfile` or `--jsonfile-pretty`): critical and high findings fail, medium ones warn; `OK` and `INFO` lines aren't findings. A check testssl couldn't run (`WARN`) is kept as info. A `FATAL` line (it couldn't connect, say) is an error, not a clean report.
- **Canary** (Playwright `--reporter=json`): a failed test fails the run, a flaky one warns. A run that errored before its tests fails, and one where every test was skipped warns, since it checked nothing.

Each finding that fails or warns the scan carries that as its `effect`, and the status is the worst effect, so the product can set aside findings an admin acknowledged and work out what's left (see [acknowledging findings](../../docs/01-overview.md#security-scans)). A report carries at most 200 findings, those with effects first, then worst first; its `summary` counts all of them.

The command's reference is in [`cli`](./cli/index.md).
