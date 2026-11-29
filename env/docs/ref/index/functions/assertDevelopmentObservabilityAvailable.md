[**@saflib/env**](../../index.md)

---

# Function: assertDevelopmentObservabilityAvailable()

> **assertDevelopmentObservabilityAvailable**(`feature?`): `void`

Belt-and-suspenders guard for dev-only observability handlers. Routers should
only be mounted in development; if this throws outside dev, treat it as a
server misconfiguration (not a client-facing 403).

## Parameters

| Parameter  | Type     | Default value         |
| ---------- | -------- | --------------------- |
| `feature?` | `string` | `"Dev observability"` |

## Returns

`void`
