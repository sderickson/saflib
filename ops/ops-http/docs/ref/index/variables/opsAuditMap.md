[**@saflib/ops-http**](../../index.md)

---

# Variable: opsAuditMap

> `const` **opsAuditMap**: `Record`\<`string`, [`OpsAuditMapEntry`](../interfaces/OpsAuditMapEntry.md)\>

Audit entries for the ops API, for a product's audit map
(`{ ...opsAuditMap, ...productEntries }`). Every change is recorded,
whoever makes it; reads are recorded when a token (an agent) makes them.
Not audited: `GET /ops/health` and `/ops/access` (polled), the signed
graph images (no caller to attribute), and the machine ingests: Alertmanager's
webhook, scan runners' reports and the log shipper's lines.
