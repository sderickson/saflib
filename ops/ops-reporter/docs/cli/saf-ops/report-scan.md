# saf-ops report-scan

```
Usage: saf-ops report-scan [options]

Parse a security tool's output and report it to the ops API (SAF_OPS_URL, with
SAF_OPS_TOKEN holding ops:report).

Options:
  --kind <kind>            The tool: trivy, nmap, zap, testssl, canary
  --target <target>        What was scanned: an image, a host or a VM
  --file <path>            The tool's output (trivy: --format json; nmap: -oX;
                           zap: -J; testssl: --jsonfile; canary: Playwright
                           --reporter=json)
  --no-strict              trivy: only warn on high/critical findings (for
                           vendor images)
  --allowed-ports <ports>  nmap: ports allowed to be open, e.g. 22,80,443,53/udp
  --zap-rules <path>       zap: the host's rules file (the one passed to
                           zap-baseline.py -c)
  --commit <sha>           The commit the scanned build came from
  --image <ref>            For image scans, the image as scanned, with its tag
  --image-digest <digest>  The scanned image's digest
  --report-url <url>       A link to the full report
  --ran-at <iso>           When the scan ran (default: now)
  --dry-run                Print the report instead of posting it
  --exit-on-fail           Exit 1 when the scan's status is fail (after
                           reporting it)
  -h, --help               display help for command
```
