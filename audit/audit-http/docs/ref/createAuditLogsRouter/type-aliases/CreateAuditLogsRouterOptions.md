[**@saflib/audit-http**](../../index.md)

---

# Type Alias: CreateAuditLogsRouterOptions

> **CreateAuditLogsRouterOptions** = `Pick`\<`AuditHttpContext`, `"getAuditDbKey"` \| `"sealAuditLog"` \| `"appendFailClosedHttpAuditIfRequired"`\> & `object`

## Type Declaration

### mounts?

> `optional` **mounts?**: `GroupRouterMount`[]

The handler groups to mount; defaults to those in `routers.ts` (route tests mount one).
