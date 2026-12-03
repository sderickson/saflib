[**@saflib/audit-http**](../../../index.md)

---

# Function: auditDigestTile()

> **auditDigestTile**(`options`): [`AuditDigestTileProvider`](../interfaces/AuditDigestTileProvider.md)

Audit log tile for the admin Overview: whether the active log is being
sealed and shipped on time (the oldest unsealed event's age, by the same
rule as the rotation watchdog). Overdue needs action where sealing is
expected (production by default); elsewhere it's a note.

## Parameters

| Parameter                | Type                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `options`                | \{ `expectSealing?`: `boolean`; `getAuditDbKey`: () => `symbol`; `now?`: () => `Date`; \} |
| `options.expectSealing?` | `boolean`                                                                                 |
| `options.getAuditDbKey`  | () => `symbol`                                                                            |
| `options.now?`           | () => `Date`                                                                              |

## Returns

[`AuditDigestTileProvider`](../interfaces/AuditDigestTileProvider.md)
