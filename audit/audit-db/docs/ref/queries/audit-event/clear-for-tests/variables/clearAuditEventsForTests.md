[**@saflib/audit-db**](../../../../index.md)

---

# Variable: clearAuditEventsForTests

> `const` **clearAuditEventsForTests**: (`dbKey`) => `Promise`\<`ReturnsError`\<\{ `deletedRows`: `number`; \}, `never`\>\>

Deletes all rows from the active audit DB. For HTTP/route tests only — does not
run VACUUM (unlike clearAuditEventsForRotation).

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |

## Returns

`Promise`\<`ReturnsError`\<\{ `deletedRows`: `number`; \}, `never`\>\>
