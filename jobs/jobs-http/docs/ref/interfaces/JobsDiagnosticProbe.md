[**@saflib/jobs-http**](../index.md)

---

# Interface: JobsDiagnosticProbe

Same shape as `@saflib/ops-http`'s `DiagnosticProbe`.

## Properties

### destination

> **destination**: `string`

---

### find

> **find**: (`ctx`) => `Promise`\<\{ `at`: `Date`; `ref`: `Ref`; \} \| `null`\>

#### Parameters

| Parameter             | Type                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `ctx`                 | \{ `remembered?`: \{ `id`: `string`; `kind`: `string`; \}; `runId`: `string`; `since`: `Date`; \} |
| `ctx.remembered?`     | \{ `id`: `string`; `kind`: `string`; \}                                                           |
| `ctx.remembered.id`   | `string`                                                                                          |
| `ctx.remembered.kind` | `string`                                                                                          |
| `ctx.runId`           | `string`                                                                                          |
| `ctx.since`           | `Date`                                                                                            |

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

> **link**: `"jobs"`

---

### run

> **run**: (`ctx`) => `Promise`\<`Ref`\>

#### Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `ctx`       | \{ `runId`: `string`; `tag`: `string`; \} |
| `ctx.runId` | `string`                                  |
| `ctx.tag`   | `string`                                  |

#### Returns

`Promise`\<`Ref`\>

---

### side

> **side**: `"server"`

---

### what

> **what**: `string`
