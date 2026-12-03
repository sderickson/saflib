[**@saflib/audit-http**](../../../index.md)

---

# Type Alias: AuditMachineActor

> **AuditMachineActor** = `object`

A non-user caller (machine credential) to attribute an audit row to.

## Properties

### actorId

> **actorId**: `string`

Stored as `actor_user_id`, prefixed by kind, e.g. `ops_token:<id>`.

---

### authMethod

> **authMethod**: `string`

Stored as `auth_method`, e.g. `ops_token`.
