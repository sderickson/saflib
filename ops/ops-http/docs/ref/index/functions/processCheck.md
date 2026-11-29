[**@saflib/ops-http**](../../index.md)

---

# Function: processCheck()

> **processCheck**(`options?`): [`HealthCheck`](../interfaces/HealthCheck.md)

Process memory against V8's heap limit, plus event loop delay since the
previous check (p99).

## Parameters

| Parameter                  | Type                                                            | Description                                                          |
| -------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| `options?`                 | \{ `warnHeapRatio?`: `number`; `warnLoopDelayMs?`: `number`; \} | -                                                                    |
| `options.warnHeapRatio?`   | `number`                                                        | Warn when heap used exceeds this fraction of the limit. Default 0.8. |
| `options.warnLoopDelayMs?` | `number`                                                        | Warn when event loop p99 delay exceeds this many ms. Default 200.    |

## Returns

[`HealthCheck`](../interfaces/HealthCheck.md)
