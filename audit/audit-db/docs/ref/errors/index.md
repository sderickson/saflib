[**@saflib/audit-db**](../index.md)

---

# errors

## Classes

| Class                                                                   | Description                                                                              |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [AuditDatabaseError](classes/AuditDatabaseError.md)                     | Superclass for all handled audit-db errors                                               |
| [InvalidAuditEventCursorError](classes/InvalidAuditEventCursorError.md) | Malformed or unparsable keyset cursor for `listAuditEventsByTimestamp`.                  |
| [MixedAuditSchemaVersionError](classes/MixedAuditSchemaVersionError.md) | Range contains more than one `schema_version` without `expectedGenesis` (verify opt-in). |
