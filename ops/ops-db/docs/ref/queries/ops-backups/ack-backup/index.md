[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-backups/ack-backup

## Interfaces

| Interface                                        | Description                         |
| ------------------------------------------------ | ----------------------------------- |
| [AckBackupParams](interfaces/AckBackupParams.md) | Who acknowledged a backup, and why. |

## Variables

| Variable                            | Description                                                                                                                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ackBackup](variables/ackBackup.md) | Mark a failed or suspicious backup as expected: a suspicious one then counts as passed, and a failure stops counting as a problem. Acknowledging again updates who, when and the note. |
