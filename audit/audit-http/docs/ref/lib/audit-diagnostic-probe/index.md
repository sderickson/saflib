[**@saflib/audit-http**](../../index.md)

---

# lib/audit-diagnostic-probe

## Interfaces

| Interface                                                  | Description                                           |
| ---------------------------------------------------------- | ----------------------------------------------------- |
| [AuditDiagnosticProbe](interfaces/AuditDiagnosticProbe.md) | Same shape as `@saflib/ops-http`'s `DiagnosticProbe`. |

## Functions

| Function                                                  | Description                                                                                                                                     |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [auditDiagnosticProbe](functions/auditDiagnosticProbe.md) | Diagnostics probe: appends a `diagnostics.test` audit event by the admin running the self-test (operation `diagnostics:<runId>`), and finds it. |
