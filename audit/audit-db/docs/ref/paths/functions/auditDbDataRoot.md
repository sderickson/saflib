[**@saflib/audit-db**](../../index.md)

---

# Function: auditDbDataRoot()

> **auditDbDataRoot**(): `string`

Directory for seal pipeline filesystem state: `.seal.lock`, `staging/`, `sealed/`,
`last-digest.json`, etc. Production uses the package `data/` folder, which Docker mounts at
`/app/<product>/service/audit/data` alongside the live SQLite file.

In tests, set `AUDIT_DATA_ROOT` to isolate seal artifacts under a temp directory (the live DB
file path is controlled separately via `auditDb.connect`).

## Returns

`string`
