[**@saflib/audit-http**](../../index.md)

---

# Type Alias: CreateAuditLogsRouterOptions

> **CreateAuditLogsRouterOptions** = `Pick`\<`AuditHttpContext`, `"getAuditDbKey"` \| `"sealAuditLog"` \| `"appendFailClosedHttpAuditIfRequired"`\> & `object`

Options for [createAuditLogsRouter](../functions/createAuditLogsRouter.md): where the audit DB is, and how to seal it.

## Type Declaration

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to those in `routers.ts` (route tests mount one).
