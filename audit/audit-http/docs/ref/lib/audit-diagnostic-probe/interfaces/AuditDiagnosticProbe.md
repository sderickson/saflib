[**@saflib/audit-http**](../../../index.md)

---

# Interface: AuditDiagnosticProbe

Same shape as `@saflib/ops-http`'s `DiagnosticProbe`.

## Properties

### destination

> **destination**: `string`

---

### find

> **find**: (`ctx`) => `Promise`\<\{ `at`: `Date`; `ref`: `Ref`; \} \| `null`\>

#### Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `ctx`       | \{ `runId`: `string`; `since`: `Date`; \} |
| `ctx.runId` | `string`                                  |
| `ctx.since` | `Date`                                    |

#### Returns

`Promise`\<\{ `at`: `Date`; `ref`: `Ref`; \} \| `null`\>

---

### id

> **id**: `string`

---

### label

> **label**: `string`

---

### link

> **link**: `"audit"`

---

### run

> **run**: (`ctx`) => `Promise`\<`void`\>

#### Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `ctx`       | \{ `runId`: `string`; `tag`: `string`; \} |
| `ctx.runId` | `string`                                  |
| `ctx.tag`   | `string`                                  |

#### Returns

`Promise`\<`void`\>

---

### side

> **side**: `"server"`

---

### what

> **what**: `string`
