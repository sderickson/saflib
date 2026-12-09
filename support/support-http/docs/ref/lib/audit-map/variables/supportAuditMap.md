[**@saflib/support-http**](../../../index.md)

---

# Variable: supportAuditMap

> `const` **supportAuditMap**: `Record`\<`string`, [`SupportAuditMapEntry`](../interfaces/SupportAuditMapEntry.md)\>

Audit entries for the support routes, for a product's audit map
(`{ ...supportAuditMap, ...productEntries }`). Every change to a ticket is
recorded, the user's own and staff's (replies, attachments, status, assignment, notes,
discarded drafts); reads aren't.
