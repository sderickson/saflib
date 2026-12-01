[**@saflib/ops-db**](../../../../index.md)

---

# Interface: ListAlertsParams

## Properties

### activeSince?

> `optional` **activeSince?**: `Date`

Alerts firing at any point since then (still firing, or resolved after it).

---

### alertnames?

> `optional` **alertnames?**: `string`[]

Only these.

---

### excludeAlertnames?

> `optional` **excludeAlertnames?**: `string`[]

Leave these out (e.g. the Watchdog heartbeat).

---

### limit?

> `optional` **limit?**: `number`

---

### statuses?

> `optional` **statuses?**: (`"firing"` \| `"resolved"`)[]

---

### unacked?

> `optional` **unacked?**: `boolean`

Only unacknowledged alerts.
