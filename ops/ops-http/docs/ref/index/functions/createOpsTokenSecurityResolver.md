[**@saflib/ops-http**](../../index.md)

---

# Function: createOpsTokenSecurityResolver()

> **createOpsTokenSecurityResolver**(`getDbKey`, `options?`): `SecurityResolver`

The `ops-token` security scheme: a standalone bearer credential (no user
session). Verifies the token against `ops-db`, enforces scopes and rate
limits, and sets `res.locals.opsToken` for handlers.

## Parameters

| Parameter  | Type                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `getDbKey` | () => `symbol`                                                        |
| `options?` | [`OpsTokenResolverOptions`](../interfaces/OpsTokenResolverOptions.md) |

## Returns

`SecurityResolver`
