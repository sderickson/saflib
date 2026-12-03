[**@saflib/audit-http**](../index.md)

---

# router

## Type Aliases

| Type Alias                                                                                 | Description                                                                                                                                        |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| [CreateAuditLogsRouterOptions](type-aliases/CreateAuditLogsRouterOptions.md)               | Options for [createAuditLogsRouter](functions/createAuditLogsRouter.md): where the audit DB is, and how to seal it.                                |
| [CreateAuditMaintenanceRouterOptions](type-aliases/CreateAuditMaintenanceRouterOptions.md) | Options for [createAuditMaintenanceRouter](functions/createAuditMaintenanceRouter.md): where the audit DB is, and how the background job seals it. |

## Functions

| Function                                                                  | Description                                                                |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [createAuditLogsRouter](functions/createAuditLogsRouter.md)               | Site-admin audit log browse, and seal when `sealAuditLog` is set.          |
| [createAuditMaintenanceRouter](functions/createAuditMaintenanceRouter.md) | Background audit seal and rotation watchdog routes under `/maintenance/*`. |
