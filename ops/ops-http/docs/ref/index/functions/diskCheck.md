[**@saflib/ops-http**](../../index.md)

---

# Function: diskCheck()

> **diskCheck**(`options`): [`HealthCheck`](../interfaces/HealthCheck.md)

Free space on the filesystem holding `path` (typically the data volume).
Duplicates node_exporter on purpose: it's the app's own view, and it works
before Prometheus is set up.

## Parameters

| Parameter                | Type                                                                            | Description                                 |
| ------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------- |
| `options`                | \{ `failFreeRatio?`: `number`; `path`: `string`; `warnFreeRatio?`: `number`; \} | -                                           |
| `options.failFreeRatio?` | `number`                                                                        | Fail below this free fraction. Default 0.1. |
| `options.path`           | `string`                                                                        | -                                           |
| `options.warnFreeRatio?` | `number`                                                                        | Warn below this free fraction. Default 0.2. |

## Returns

[`HealthCheck`](../interfaces/HealthCheck.md)
