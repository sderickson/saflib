[**@saflib/ops-http**](../../index.md)

---

# Function: effectiveMetricsConfig()

> **effectiveMetricsConfig**(`metrics`, `env?`): [`OpsMetricsConfig`](../interfaces/OpsMetricsConfig.md) \| `undefined`

Development stacks don't run Prometheus. Without an explicit proxy URL
there, metrics are off (endpoints 404, the digest skips them) rather than
failing every query with a 502 that becomes an issue.

## Parameters

| Parameter | Type                                                                   | Default value |
| --------- | ---------------------------------------------------------------------- | ------------- |
| `metrics` | [`OpsMetricsConfig`](../interfaces/OpsMetricsConfig.md) \| `undefined` | `undefined`   |
| `env?`    | `ProcessEnv`                                                           | `process.env` |

## Returns

[`OpsMetricsConfig`](../interfaces/OpsMetricsConfig.md) \| `undefined`
