[**@saflib/audit-db**](../../index.md)

---

# Type Alias: ShipSealedArchiveCallback

> **ShipSealedArchiveCallback** = (`ctx`) => `Promise`\<\{ `archive_key`: `string`; \}\>

Host uploads the sealed archive and sends the seal report (email, etc.) off-system.

## Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `ctx`     | [`ShipSealedArchiveContext`](ShipSealedArchiveContext.md) |

## Returns

`Promise`\<\{ `archive_key`: `string`; \}\>
