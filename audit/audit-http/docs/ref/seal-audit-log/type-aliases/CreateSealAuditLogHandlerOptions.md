[**@saflib/audit-http**](../../index.md)

---

# Type Alias: CreateSealAuditLogHandlerOptions

> **CreateSealAuditLogHandlerOptions** = `object`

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

### sealAuditLog

> **sealAuditLog**: (`triggeredBy`) => `Promise`\<`AuditSealResult`\>

#### Parameters

| Parameter               | Type                                             |
| ----------------------- | ------------------------------------------------ |
| `triggeredBy`           | \{ `requestId`: `string`; `userId`: `string`; \} |
| `triggeredBy.requestId` | `string`                                         |
| `triggeredBy.userId`    | `string`                                         |

#### Returns

`Promise`\<`AuditSealResult`\>
