[**@saflib/support-http**](../../index.md)

---

# lib/audit-map

## Interfaces

| Interface                                                  | Description                                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [SupportAuditMapEntry](interfaces/SupportAuditMapEntry.md) | Same shape as `@saflib/audit-http`'s `AuditMapEntry` (support doesn't depend on audit). |

## Variables

| Variable                                        | Description                                                                                                                                                                                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [supportAuditMap](variables/supportAuditMap.md) | Audit entries for the support routes, for a product's audit map (`{ ...supportAuditMap, ...productEntries }`). Every change to a ticket is recorded, the user's own and staff's (replies, attachments, status, assignment, notes, discarded drafts); reads aren't. |
