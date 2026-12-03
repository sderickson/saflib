[**@saflib/audit-http**](../../../index.md)

---

# Function: auditDiagnosticProbe()

> **auditDiagnosticProbe**(`options`): [`AuditDiagnosticProbe`](../interfaces/AuditDiagnosticProbe.md)

Diagnostics probe: appends a `diagnostics.test` audit event by the admin
running the self-test (operation `diagnostics:<runId>`), and finds it.

## Parameters

| Parameter               | Type                                   |
| ----------------------- | -------------------------------------- |
| `options`               | \{ `getAuditDbKey`: () => `symbol`; \} |
| `options.getAuditDbKey` | () => `symbol`                         |

## Returns

[`AuditDiagnosticProbe`](../interfaces/AuditDiagnosticProbe.md)
