[**@saflib/audit-db**](../../../index.md)

---

# queries/audit-event/verify-chain

## Type Aliases

| Type Alias                                                                     | Description |
| ------------------------------------------------------------------------------ | ----------- |
| [VerifyAuditChainError](type-aliases/VerifyAuditChainError.md)                 | -           |
| [VerifyAuditChainFailure](type-aliases/VerifyAuditChainFailure.md)             | -           |
| [VerifyAuditChainFailureReason](type-aliases/VerifyAuditChainFailureReason.md) | -           |
| [VerifyAuditChainParams](type-aliases/VerifyAuditChainParams.md)               | -           |
| [VerifyAuditChainResult](type-aliases/VerifyAuditChainResult.md)               | -           |
| [VerifyAuditChainSuccess](type-aliases/VerifyAuditChainSuccess.md)             | -           |

## Variables

| Variable                                          | Description |
| ------------------------------------------------- | ----------- |
| [verifyAuditChain](variables/verifyAuditChain.md) | -           |

## Functions

| Function                                                                    | Description                                                                                                                                                         |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [mapAuditEventSqliteIterateRow](functions/mapAuditEventSqliteIterateRow.md) | Maps a better-sqlite3 `iterate()` row (driver shapes) into `AuditEventEntity`. Exported for focused unit tests (driver may return JSON as string or parsed object). |
