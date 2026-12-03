[**@saflib/audit-http**](../../index.md)

---

# lib/audit-rotation-health-check

## Functions

| Function                                                                      | Description                                                                                                                                                                                                         |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createAuditRotationHealthCheck](functions/createAuditRotationHealthCheck.md) | `audit-rotation`: the same staleness rule as the rotation watchdog (the oldest row in the active audit DB should be under ~26h old), as a health check. Warns past 25h so there's notice before the watchdog fails. |
