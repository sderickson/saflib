[**@saflib/audit-http**](../../index.md)

---

# lib/kratos-action-audit

## Interfaces

| Interface                                          | Description                                                                                                                                   |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [KratosActionLike](interfaces/KratosActionLike.md) | The parts of a Kratos webhook delivery (`@saflib/ory-kratos-http`'s `KratosAction`) this needs; structural so audit doesn't depend on Kratos. |

## Functions

| Function                                                      | Description                                                                                                                                                                                                           |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [kratosActionAuditEvent](functions/kratosActionAuditEvent.md) | One audit row for a Kratos webhook delivery: sign-ins, sign-ups, recovery and settings changes (password, second factors), with the method, IP and user agent. Event types look like `kratos.login.password.success`. |
| [kratosFlowKind](functions/kratosFlowKind.md)                 | Which self-service flow a delivery came from.                                                                                                                                                                         |
| [recordKratosAction](functions/recordKratosAction.md)         | Append the delivery's audit row; failures are logged, never thrown (the sign-in already happened).                                                                                                                    |
