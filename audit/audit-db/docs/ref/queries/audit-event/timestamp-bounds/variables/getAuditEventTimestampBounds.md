[**@saflib/audit-db**](../../../../index.md)

---

# Variable: getAuditEventTimestampBounds

> `const` **getAuditEventTimestampBounds**: (`dbKey`) => `Promise`\<`ReturnsError`\<[`AuditEventTimestampBounds`](../type-aliases/AuditEventTimestampBounds.md), `never`\>\>

Earliest and latest `ts` in the table (nulls when empty).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |

## Returns

`Promise`\<`ReturnsError`\<[`AuditEventTimestampBounds`](../type-aliases/AuditEventTimestampBounds.md), `never`\>\>
