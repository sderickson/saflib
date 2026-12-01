[**@saflib/audit-http**](../../index.md)

---

# Type Alias: CreateAuditMaintenanceRouterOptions

> **CreateAuditMaintenanceRouterOptions** = `Pick`\<`AuditHttpContext`, `"getAuditDbKey"`\> & `object`

Options for [createAuditMaintenanceRouter](../functions/createAuditMaintenanceRouter.md): where the audit DB is, and how the background job seals it.

## Type Declaration

### sealAuditLogMaintenance

> **sealAuditLogMaintenance**: () => `Promise`\<`AuditSealResult`\>

#### Returns

`Promise`\<`AuditSealResult`\>
