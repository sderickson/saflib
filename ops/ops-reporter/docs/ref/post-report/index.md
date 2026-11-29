[**@saflib/ops-reporter**](../index.md)

---

# post-report

## Interfaces

| Interface                                            | Description                     |
| ---------------------------------------------------- | ------------------------------- |
| [PostReportOptions](interfaces/PostReportOptions.md) | Where and how to send a report. |

## Type Aliases

| Type Alias                               | Description                        |
| ---------------------------------------- | ---------------------------------- |
| [PostedScan](type-aliases/PostedScan.md) | The stored report the API returns. |

## Functions

| Function                              | Description                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [postReport](functions/postReport.md) | Posts one report to `POST /ops/security-scans`. Throws with the API's message when it's refused, so a runner's step fails visibly. |
