[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsAuditSource

Where `GET /ops/audit` reads from. The audit package provides one
(`opsAuditSource` in `@saflib/audit-http`); ops doesn't depend on audit.
Throw an error with `status: 400` for a bad cursor.

## Methods

### list()

> **list**(`params`): `Promise`\<\{ `events`: `object`[]; `nextCursor`: `string` \| `null`; \}\>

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

`Promise`\<\{ `events`: `object`[]; `nextCursor`: `string` \| `null`; \}\>
