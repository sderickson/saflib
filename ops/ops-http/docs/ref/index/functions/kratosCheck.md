[**@saflib/ops-http**](../../index.md)

---

# Function: kratosCheck()

> **kratosCheck**(`options?`): [`HealthCheck`](../interfaces/HealthCheck.md)

Kratos readiness (`GET <admin>/health/ready`). Products authenticate through
Kratos, so the service is not healthy for users when Kratos is down even if
its own process is. `baseUrl` defaults to `KRATOS_ADMIN_API_URL`
(`http://kratos:4434`).

## Parameters

| Parameter          | Type                        |
| ------------------ | --------------------------- |
| `options?`         | \{ `baseUrl?`: `string`; \} |
| `options.baseUrl?` | `string`                    |

## Returns

[`HealthCheck`](../interfaces/HealthCheck.md)
