[**@saflib/ops-http**](../../index.md)

---

# Interface: DiagnosticProbe

One observability self-test. Server probes send their signal in `run`;
client probes are fired by the browser. `find` looks for the run's tagged
signal where it should land. Products add probes (jobs, audit) through
`OpsRouterOptions.diagnosticProbes`.

## Properties

### destination

> **destination**: `string`

---

### find

> **find**: (`ctx`) => `Promise`\<[`DiagnosticFound`](../type-aliases/DiagnosticFound.md)\>

#### Parameters

| Parameter         | Type                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| `ctx`             | \{ `remembered?`: [`DiagnosticRef`](../type-aliases/DiagnosticRef.md); `runId`: `string`; `since`: `Date`; \} |
| `ctx.remembered?` | [`DiagnosticRef`](../type-aliases/DiagnosticRef.md)                                                           |
| `ctx.runId`       | `string`                                                                                                      |
| `ctx.since`       | `Date`                                                                                                        |

#### Returns

`Promise`\<[`DiagnosticFound`](../type-aliases/DiagnosticFound.md)\>

---

### id

> **id**: `string`

---

### label

> **label**: `string`

---

### link

> **link**: `"issues"` \| `"logs"` \| `"jobs"` \| `"audit"` \| `"alerts"` \| `"metrics"`

---

### run?

> `optional` **run?**: (`ctx`) => `Promise`\<`void` \| [`DiagnosticRef`](../type-aliases/DiagnosticRef.md)\>

Send the signal. Return a ref when the signal can't carry the tag
itself (e.g. a job id), and `find` gets it back as `remembered`.

#### Parameters

| Parameter   | Type                                      |
| ----------- | ----------------------------------------- |
| `ctx`       | \{ `runId`: `string`; `tag`: `string`; \} |
| `ctx.runId` | `string`                                  |
| `ctx.tag`   | `string`                                  |

#### Returns

`Promise`\<`void` \| [`DiagnosticRef`](../type-aliases/DiagnosticRef.md)\>

---

### side

> **side**: `"client"` \| `"server"`

---

### skipReason?

> `optional` **skipReason?**: () => `string` \| `Promise`\<`string` \| `null`\> \| `null`

Why it can't run here, or null.

#### Returns

`string` \| `Promise`\<`string` \| `null`\> \| `null`

---

### what

> **what**: `string`
