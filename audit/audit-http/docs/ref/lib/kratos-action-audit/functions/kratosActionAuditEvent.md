[**@saflib/audit-http**](../../../index.md)

---

# Function: kratosActionAuditEvent()

> **kratosActionAuditEvent**(`action`, `now?`): `AppendAuditEventParams`

One audit row for a Kratos webhook delivery: sign-ins, sign-ups, recovery
and settings changes (password, second factors), with the method, IP and
user agent. Event types look like `kratos.login.password.success`.

Kratos's `after` hooks only fire when a flow succeeds, so failed sign-in
attempts aren't seen here.

## Parameters

| Parameter | Type                                                    |
| --------- | ------------------------------------------------------- |
| `action`  | [`KratosActionLike`](../interfaces/KratosActionLike.md) |
| `now?`    | `Date`                                                  |

## Returns

`AppendAuditEventParams`
