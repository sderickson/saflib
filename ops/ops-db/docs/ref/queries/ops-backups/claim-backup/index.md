[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-backups/claim-backup

## Variables

| Variable                                | Description                                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [claimBackup](variables/claimBackup.md) | Claim a backup: insert a `running` row for `claimKey`. Each key is claimed once, so when two processes (blue/green) race, one gets OpsBackupAlreadyClaimedError and skips it. |
