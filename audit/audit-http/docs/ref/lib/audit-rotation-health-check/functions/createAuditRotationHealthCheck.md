[**@saflib/audit-http**](../../../index.md)

---

# Function: createAuditRotationHealthCheck()

> **createAuditRotationHealthCheck**(`options`): `HealthCheck`

`audit-rotation`: the same staleness rule as the rotation watchdog (the
oldest row in the active audit DB should be under ~26h old), as a health
check. Warns past 25h so there's notice before the watchdog fails.

## Parameters

| Parameter               | Type                                   |
| ----------------------- | -------------------------------------- |
| `options`               | \{ `getAuditDbKey`: () => `symbol`; \} |
| `options.getAuditDbKey` | () => `symbol`                         |

## Returns

`HealthCheck`
