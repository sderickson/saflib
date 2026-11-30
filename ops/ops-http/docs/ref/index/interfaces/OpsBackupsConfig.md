[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsBackupsConfig

App-managed backups: which databases, where they go, how long they're kept,
and when one looks wrong. Pass it as `createOpsRouter({ backups })`.

## Properties

### databases

> **databases**: [`BackupDatabase`](BackupDatabase.md)[]

---

### preMigrationDir?

> `optional` **preMigrationDir?**: `string`

Where pre-migration snapshots land (see `enablePreMigrationBackups`);
the schedule uploads them as `pre-migration` backups.

---

### retentionDays?

> `optional` **retentionDays?**: `number`

How long backups are kept. Keep this well under any limit the product's
terms set on holding deleted data. Default 14 days.

---

### store

> **store**: `ObjectStore`

The backups bucket (a store of its own, not the product's blobs).

---

### vanishRatio?

> `optional` **vanishRatio?**: `number`

A database whose total rows fall to this fraction of the previous
backup's or less looks wrong (see `checkVanished`). Default 0.1.
