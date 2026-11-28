[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsTokenResolverOptions

## Properties

### failuresPerIpPerMinute?

> `optional` **failuresPerIpPerMinute?**: `number`

Failed authentications per minute per client IP. Default 20.

---

### limiters?

> `optional` **limiters?**: `object`

Injected for tests.

#### failuresPerIp

> **failuresPerIp**: [`FixedWindowLimiter`](FixedWindowLimiter.md)

#### perToken

> **perToken**: [`FixedWindowLimiter`](FixedWindowLimiter.md)

---

### perTokenPerMinute?

> `optional` **perTokenPerMinute?**: `number`

Requests per minute per token. Default 120.
