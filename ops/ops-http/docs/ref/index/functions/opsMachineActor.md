[**@saflib/ops-http**](../../index.md)

---

# Function: opsMachineActor()

> **opsMachineActor**(`res`): \{ `actorId`: `string`; `authMethod`: `string`; \} \| `undefined`

For `createAuditRecorder({ resolveMachineActor })`: attributes ops API
requests to their token (`auth_method: ops_token`,
`actor_user_id: ops_token:<id>`).

## Parameters

| Parameter | Type       |
| --------- | ---------- |
| `res`     | `Response` |

## Returns

\{ `actorId`: `string`; `authMethod`: `string`; \} \| `undefined`
