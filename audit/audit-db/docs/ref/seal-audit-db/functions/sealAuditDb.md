[**@saflib/audit-db**](../../index.md)

---

# Function: sealAuditDb()

> **sealAuditDb**(`trigger`, `options`): `Promise`\<[`AuditSealResult`](../../seal-types/interfaces/AuditSealResult.md)\>

Seal the active audit DB: verify chain, snapshot, compress, then delegate
upload + off-system seal reporting to [SealAuditDbOptions.shipSealedArchive](../../seal-types/type-aliases/SealAuditDbOptions.md#shipsealedarchive).
Clears the active store only after ship succeeds.

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `trigger` | [`AuditSealTrigger`](../../seal-types/type-aliases/AuditSealTrigger.md)     |
| `options` | [`SealAuditDbOptions`](../../seal-types/type-aliases/SealAuditDbOptions.md) |

## Returns

`Promise`\<[`AuditSealResult`](../../seal-types/interfaces/AuditSealResult.md)\>
