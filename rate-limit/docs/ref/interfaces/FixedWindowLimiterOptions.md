[**@saflib/rate-limit**](../index.md)

---

# Interface: FixedWindowLimiterOptions

How many hits a key may make per window, and where counts live.

## Properties

### limit

> **limit**: `number`

---

### now?

> `optional` **now?**: () => `number`

#### Returns

`number`

---

### store?

> `optional` **store?**: [`RateLimitStore`](RateLimitStore.md)

Defaults to memory (per process). Use `createSqliteStore` to share across processes.

---

### windowMs

> **windowMs**: `number`
