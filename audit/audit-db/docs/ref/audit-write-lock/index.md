[**@saflib/audit-db**](../index.md)

---

# audit-write-lock

## Functions

| Function                                              | Description                                                                                                                                                                                                                                               |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [auditWriteLockPath](functions/auditWriteLockPath.md) | Sentinel for cross-process serialization of audit DB writes (append + rotation clear): beside the connected database file, so every process (and container) sharing that file shares the lock, and it lives wherever the database's directory is mounted. |
| [withAuditWriteLock](functions/withAuditWriteLock.md) | Exclusive filesystem lock shared by every process that mutates the active audit chain (appends, rotation clear). Complements SQLite `BEGIN IMMEDIATE` when multiple product service processes share one on-disk audit DB.                                 |
