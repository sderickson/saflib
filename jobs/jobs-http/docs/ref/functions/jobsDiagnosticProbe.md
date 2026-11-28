[**@saflib/jobs-http**](../index.md)

---

# Function: jobsDiagnosticProbe()

> **jobsDiagnosticProbe**(`options`): [`JobsDiagnosticProbe`](../interfaces/JobsDiagnosticProbe.md)

Diagnostics probe: enqueues a job that fails on its first attempt and is
never retried (`raiseTestErrorMaintenance` answers 500 with
`X-Jobs-Retry: never`), and reports it once the queue marks it dead.

## Parameters

| Parameter              | Type                                                        |
| ---------------------- | ----------------------------------------------------------- |
| `options`              | \{ `getDbKey`: () => `symbol`; `operationId?`: `string`; \} |
| `options.getDbKey`     | () => `symbol`                                              |
| `options.operationId?` | `string`                                                    |

## Returns

[`JobsDiagnosticProbe`](../interfaces/JobsDiagnosticProbe.md)
