[**@saflib/audit-http**](../../../index.md)

---

# Type Alias: AuditRecorder

> **AuditRecorder** = `object`

## Properties

### appendFailClosedHttpAuditIfRequired

> **appendFailClosedHttpAuditIfRequired**: (`req`, `res`, `options`) => `Promise`\<`void`\>

#### Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `req`     | `Request`                                                                   |
| `res`     | `Response`                                                                  |
| `options` | [`FailClosedHttpAuditOptions`](../interfaces/FailClosedHttpAuditOptions.md) |

#### Returns

`Promise`\<`void`\>

---

### clearAuditMapOverrideForTests

> **clearAuditMapOverrideForTests**: () => `void`

#### Returns

`void`

---

### middleware

> **middleware**: () => `Handler`

#### Returns

`Handler`

---

### setAuditMapOverrideForTests

> **setAuditMapOverrideForTests**: (`map`) => `void`

#### Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `map`     | `Record`\<`string`, [`AuditMapEntry`](../../audit-map/interfaces/AuditMapEntry.md)\> |

#### Returns

`void`
