[**@saflib/audit-http**](../../index.md)

---

# lib/audit-recorder

## Interfaces

| Interface                                                              | Description                                                          |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [FailClosedHttpAuditOptions](interfaces/FailClosedHttpAuditOptions.md) | -                                                                    |
| [HttpAuditRecorderLocals](interfaces/HttpAuditRecorderLocals.md)       | `res.locals` keys written by the audit recorder / fail-closed audit. |

## Type Aliases

| Type Alias                                                   | Description                                                          |
| ------------------------------------------------------------ | -------------------------------------------------------------------- |
| [AuditMachineActor](type-aliases/AuditMachineActor.md)       | A non-user caller (machine credential) to attribute an audit row to. |
| [AuditRecorder](type-aliases/AuditRecorder.md)               | -                                                                    |
| [AuditRecorderOptions](type-aliases/AuditRecorderOptions.md) | -                                                                    |

## Functions

| Function                                                | Description                                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [createAuditRecorder](functions/createAuditRecorder.md) | Factory for HTTP audit recording wired to a product's audit DB key and route map. |
| [resolveRoutePattern](functions/resolveRoutePattern.md) | -                                                                                 |
