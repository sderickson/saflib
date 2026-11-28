[**@saflib/ops-http**](../../index.md)

---

# Interface: HealthCheck

## Properties

### name

> **name**: `string`

Stable identifier, e.g. `disk`, `db`, `audit-rotation`.

---

### run

> **run**: () => `Promise`\<[`HealthCheckOutcome`](HealthCheckOutcome.md)\>

#### Returns

`Promise`\<[`HealthCheckOutcome`](HealthCheckOutcome.md)\>

---

### timeoutMs?

> `optional` **timeoutMs?**: `number`

Default 2000ms. A check that times out reports `fail`.
