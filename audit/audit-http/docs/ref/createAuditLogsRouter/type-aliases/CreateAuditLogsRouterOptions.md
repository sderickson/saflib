[**@saflib/audit-http**](../../index.md)

---

# Type Alias: CreateAuditLogsRouterOptions

> **CreateAuditLogsRouterOptions** = `object`

## Properties

### appendFailClosedHttpAuditIfRequired?

> `optional` **appendFailClosedHttpAuditIfRequired?**: (`req`, `res`, `meta`) => `Promise`\<`void`\>

#### Parameters

| Parameter                 | Type                                  |
| ------------------------- | ------------------------------------- |
| `req`                     | `Request`                             |
| `res`                     | `Response`                            |
| `meta`                    | \{ `responseStatusCode`: `number`; \} |
| `meta.responseStatusCode` | `number`                              |

#### Returns

`Promise`\<`void`\>

---

### getAuditDbKey

> **getAuditDbKey**: () => `DbKey`

#### Returns

`DbKey`

---

### sealAuditLog?

> `optional` **sealAuditLog?**: (`triggeredBy`) => `Promise`\<`AuditSealResult`\>

When set, mounts `POST /audit-logs/seal`.

#### Parameters

| Parameter               | Type                                             |
| ----------------------- | ------------------------------------------------ |
| `triggeredBy`           | \{ `requestId`: `string`; `userId`: `string`; \} |
| `triggeredBy.requestId` | `string`                                         |
| `triggeredBy.userId`    | `string`                                         |

#### Returns

`Promise`\<`AuditSealResult`\>
