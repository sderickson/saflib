[**@saflib/node-log-db**](../../index.md)

---

# Interface: RetentionOptions

## Properties

### eventMaxAgeDays?

> `optional` **eventMaxAgeDays?**: `number`

Delete product events (lines with `event` set) older than this. They're
small and are the long view of what users do. Default 180 days.

---

### httpMaxAgeDays?

> `optional` **httpMaxAgeDays?**: `number`

Delete `http` (one per request) lines older than this. They're the
bulk of the store and matter mostly while debugging recent traffic.
Default 7 days.

---

### maxAgeDays?

> `optional` **maxAgeDays?**: `number`

Delete lines older than this. Default 14 days.

---

### maxBytes?

> `optional` **maxBytes?**: `number`

Delete oldest lines while live data exceeds this. Default 512 MB.

---

### templateMaxAgeDays?

> `optional` **templateMaxAgeDays?**: `number`

Forget templates not seen for this long. Default 90 days.
