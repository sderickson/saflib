[**@saflib/cron-http**](../index.md)

---

# Function: createCronHealthCheck()

> **createCronHealthCheck**(`options`): `HealthCheck`

`cron`: warns when an enabled cron job's last run failed or timed out.
Names the failing jobs (they're code-defined names, not user input).

## Parameters

| Parameter          | Type                              |
| ------------------ | --------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; \} |
| `options.getDbKey` | () => `symbol`                    |

## Returns

`HealthCheck`
