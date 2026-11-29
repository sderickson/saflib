[**@saflib/jobs-http**](../index.md)

---

# Function: createJobsHealthCheck()

> **createJobsHealthCheck**(`options`): `HealthCheck`

`jobs`: warns when any job went dead (exhausted its retries) in the last
24h, and reports queue depth by status.

## Parameters

| Parameter          | Type                              |
| ------------------ | --------------------------------- |
| `options`          | \{ `getDbKey`: () => `symbol`; \} |
| `options.getDbKey` | () => `symbol`                    |

## Returns

`HealthCheck`
