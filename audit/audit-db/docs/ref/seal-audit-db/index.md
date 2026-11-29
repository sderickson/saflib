[**@saflib/audit-db**](../index.md)

---

# seal-audit-db

## Functions

| Function                                | Description                                                                                                                                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [sealAuditDb](functions/sealAuditDb.md) | Seal the active audit DB: verify chain, snapshot, compress, then delegate upload + off-system seal reporting to [SealAuditDbOptions.shipSealedArchive](../seal-types/type-aliases/SealAuditDbOptions.md#shipsealedarchive). Clears the active store only after ship succeeds. |

## References

### AuditSealArtifact

Re-exports [AuditSealArtifact](../seal-types/type-aliases/AuditSealArtifact.md)

---

### AuditSealResult

Re-exports [AuditSealResult](../seal-types/interfaces/AuditSealResult.md)

---

### AuditSealTrigger

Re-exports [AuditSealTrigger](../seal-types/type-aliases/AuditSealTrigger.md)

---

### SealAuditDbOptions

Re-exports [SealAuditDbOptions](../seal-types/type-aliases/SealAuditDbOptions.md)

---

### ShipSealedArchiveCallback

Re-exports [ShipSealedArchiveCallback](../seal-types/type-aliases/ShipSealedArchiveCallback.md)

---

### ShipSealedArchiveContext

Re-exports [ShipSealedArchiveContext](../seal-types/type-aliases/ShipSealedArchiveContext.md)
