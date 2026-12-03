[**@saflib/audit-http**](../../index.md)

---

# lib/audit-digest-tile

## Interfaces

| Interface                                                        | Description                                              |
| ---------------------------------------------------------------- | -------------------------------------------------------- |
| [AuditDigestTileProvider](interfaces/AuditDigestTileProvider.md) | Same shape as `@saflib/ops-http`'s `DigestTileProvider`. |

## Functions

| Function                                        | Description                                                                                                                                                                                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [auditDigestTile](functions/auditDigestTile.md) | Audit log tile for the admin Overview: whether the active log is being sealed and shipped on time (the oldest unsealed event's age, by the same rule as the rotation watchdog). Overdue needs action where sealing is expected (production by default); elsewhere it's a note. |
