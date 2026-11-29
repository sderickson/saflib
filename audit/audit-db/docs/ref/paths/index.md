[**@saflib/audit-db**](../index.md)

---

# paths

## Functions

| Function                                                          | Description                                                                                                                                                                                                                                        |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [auditDbDataRoot](functions/auditDbDataRoot.md)                   | Directory for seal pipeline filesystem state: `.seal.lock`, `staging/`, `sealed/`, `last-digest.json`, etc. Production uses the package `data/` folder, which Docker mounts at `/app/<product>/service/audit/data` alongside the live SQLite file. |
| [defaultAuditDbSqlitePath](functions/defaultAuditDbSqlitePath.md) | Default on-disk path for the active audit SQLite database — identical to `auditDb.connect({ onDisk: true })`.                                                                                                                                      |
