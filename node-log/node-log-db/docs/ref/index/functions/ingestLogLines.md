[**@saflib/node-log-db**](../../index.md)

---

# Function: ingestLogLines()

> **ingestLogLines**(`dbKey`, `lines`, `options?`): `number`

Persists lines that came from outside this process (a platform service's
logs, posted by the log shipper): redacted and templated like the app's
own, written at once. Retention is the transport's job. Returns how many
were written.

## Parameters

| Parameter         | Type                                              |
| ----------------- | ------------------------------------------------- |
| `dbKey`           | `symbol`                                          |
| `lines`           | [`LogLineInput`](../interfaces/LogLineInput.md)[] |
| `options?`        | \{ `redact?`: `RedactOptions`; \}                 |
| `options.redact?` | `RedactOptions`                                   |

## Returns

`number`
