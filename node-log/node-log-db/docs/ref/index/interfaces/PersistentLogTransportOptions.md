[**@saflib/node-log-db**](../../index.md)

---

# Interface: PersistentLogTransportOptions

## Properties

### flushIntervalMs?

> `optional` **flushIntervalMs?**: `number`

Default 1000ms.

---

### getDbKey

> **getDbKey**: () => `symbol`

#### Returns

`symbol`

---

### maxQueue?

> `optional` **maxQueue?**: `number`

Lines held in memory before new ones are dropped. Default 10,000.

---

### minLevel?

> `optional` **minLevel?**: `"error"` \| `"warn"` \| `"info"` \| `"http"` \| `"verbose"` \| `"debug"` \| `"silly"`

Least severe level persisted. Default `http` (includes the one-per-request lines).

---

### onRedaction?

> `optional` **onRedaction?**: (`event`) => `void`

Called for each line where redaction masked something, so the caller can
raise an issue to fix the log call. Must not throw or log synchronously
through this transport.

#### Parameters

| Parameter | Type                                  |
| --------- | ------------------------------------- |
| `event`   | [`RedactionEvent`](RedactionEvent.md) |

#### Returns

`void`

---

### redact?

> `optional` **redact?**: `RedactOptions`

---

### retention?

> `optional` **retention?**: [`RetentionOptions`](RetentionOptions.md)

Retention limits, applied every `retentionIntervalMs` (default 10 min).

---

### retentionIntervalMs?

> `optional` **retentionIntervalMs?**: `number`
