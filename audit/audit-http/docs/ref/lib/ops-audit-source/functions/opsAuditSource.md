[**@saflib/audit-http**](../../../index.md)

---

# Function: opsAuditSource()

> **opsAuditSource**(`options`): `object`

The audit log for the ops API (`createOpsRouter({ audit })`), newest
first. Same shape as `@saflib/ops-http`'s `OpsAuditSource`. Hash-chain
and build fields are left out; details are marked untrusted.

## Parameters

| Parameter               | Type                                   |
| ----------------------- | -------------------------------------- |
| `options`               | \{ `getAuditDbKey`: () => `symbol`; \} |
| `options.getAuditDbKey` | () => `symbol`                         |

## Returns

`object`

### list()

> **list**(`params`): `Promise`\<\{ `events`: [`OpsAuditEventShape`](../interfaces/OpsAuditEventShape.md)[]; `nextCursor`: `string` \| `null`; \}\>

#### Parameters

| Parameter             | Type                                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| `params`              | \{ `cursor?`: `string`; `eventPrefix?`: `string`; `limit`: `number`; `since?`: `Date`; `userId?`: `string`; \} |
| `params.cursor?`      | `string`                                                                                                       |
| `params.eventPrefix?` | `string`                                                                                                       |
| `params.limit`        | `number`                                                                                                       |
| `params.since?`       | `Date`                                                                                                         |
| `params.userId?`      | `string`                                                                                                       |

#### Returns

`Promise`\<\{ `events`: [`OpsAuditEventShape`](../interfaces/OpsAuditEventShape.md)[]; `nextCursor`: `string` \| `null`; \}\>
