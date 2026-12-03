[**@saflib/audit-http**](../../index.md)

---

# lib/ops-audit-source

## Interfaces

| Interface                                              | Description                                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [OpsAuditEventShape](interfaces/OpsAuditEventShape.md) | One event as `GET /ops/audit` returns it (`@saflib/ops-spec`'s OpsAuditEvent). |

## Functions

| Function                                      | Description                                                                                                                                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [opsAuditSource](functions/opsAuditSource.md) | The audit log for the ops API (`createOpsRouter({ audit })`), newest first. Same shape as `@saflib/ops-http`'s `OpsAuditSource`. Hash-chain and build fields are left out; details are marked untrusted. |
