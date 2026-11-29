[**@saflib/audit-db**](../../../../index.md)

---

# Variable: clearAuditEventsForRotation

> `const` **clearAuditEventsForRotation**: (`dbKey`) => `Promise`\<`ReturnsError`\<\{ `deletedRows`: `number`; \}, `never`\>\>

Empties the active audit-event table and reclaims disk space.

**Privileged: only the audit-rotator's seal pipeline should call this**, and
only AFTER a sealed archive has been uploaded to GCS, renamed to `sealed/`,
and the digest email has succeeded.

`BEGIN IMMEDIATE` + `DELETE` + `COMMIT`, then `VACUUM` outside the transaction.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |

## Returns

`Promise`\<`ReturnsError`\<\{ `deletedRows`: `number`; \}, `never`\>\>
