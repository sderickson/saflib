[**@saflib/ops-reporter**](../index.md)

---

# findings

## Type Aliases

| Type Alias                                   | Description                                                                 |
| -------------------------------------------- | --------------------------------------------------------------------------- |
| [ParsedScan](type-aliases/ParsedScan.md)     | What a parser produces from a tool's output: everything but where and when. |
| [ScanFinding](type-aliases/ScanFinding.md)   | One finding in a report.                                                    |
| [ScanReport](type-aliases/ScanReport.md)     | A scan report as `POST /ops/security-scans` takes it.                       |
| [ScanSeverity](type-aliases/ScanSeverity.md) | A finding's severity.                                                       |
| [ScanStatus](type-aliases/ScanStatus.md)     | A report's verdict.                                                         |

## Variables

| Variable                                   | Description                                                                      |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| [MAX\_FINDINGS](variables/MAX_FINDINGS.md) | The most findings a report carries (the API's limit); `summary` counts them all. |
| [SEVERITIES](variables/SEVERITIES.md)      | Severities from worst to least.                                                  |

## Functions

| Function                                  | Description                                                                                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [clip](functions/clip.md)                 | Cuts a string from a tool's output to a field's limit.                                                                               |
| [summarize](functions/summarize.md)       | Counts findings by severity.                                                                                                         |
| [toParsedScan](functions/toParsedScan.md) | Builds a parsed scan from all of a tool's findings: counts them all, then keeps the worst `MAX_FINDINGS` (stable within a severity). |
