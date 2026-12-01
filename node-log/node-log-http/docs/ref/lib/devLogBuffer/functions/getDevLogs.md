[**@saflib/node-log-http**](../../../index.md)

---

# Function: getDevLogs()

> **getDevLogs**(`options?`): [`DevLogEntry`](../interfaces/DevLogEntry.md)[]

Snapshot of buffered logs. When `afterId` is set, only entries with
`id > afterId` are returned (same semantics as SSE Last-Event-ID).

## Parameters

| Parameter          | Type                                            |
| ------------------ | ----------------------------------------------- |
| `options?`         | \{ `afterId?`: `number`; `limit?`: `number`; \} |
| `options.afterId?` | `number`                                        |
| `options.limit?`   | `number`                                        |

## Returns

[`DevLogEntry`](../interfaces/DevLogEntry.md)[]
