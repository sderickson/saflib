[**@saflib/audit-db**](../../index.md)

---

# schemas/audit-event

## Type Aliases

| Type Alias                                             | Description                                                                                                                                                    |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AuditEventDetails](type-aliases/AuditEventDetails.md) | Stored `details` JSON (see audit-log spec). The `source` discriminator matches the row's `source` column so archived rows remain self-describing under ATTACH. |
| [AuditEventEntity](type-aliases/AuditEventEntity.md)   | -                                                                                                                                                              |
| [AuditSource](type-aliases/AuditSource.md)             | -                                                                                                                                                              |

## Variables

| Variable                                        | Description |
| ----------------------------------------------- | ----------- |
| [auditEventTable](variables/auditEventTable.md) | -           |
| [auditSources](variables/auditSources.md)       | -           |
