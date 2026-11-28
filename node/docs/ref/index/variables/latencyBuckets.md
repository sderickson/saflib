[**@saflib/node**](../../index.md)

---

# Variable: latencyBuckets

> `const` **latencyBuckets**: `number`[]

Standard latency buckets (seconds), roughly 1-2.5-5 steps from 5ms to 30s.
Fine enough for a meaningful p95; status codes are grouped into classes
(see [statusClass](../functions/statusClass.md)) to pay for the extra series.
