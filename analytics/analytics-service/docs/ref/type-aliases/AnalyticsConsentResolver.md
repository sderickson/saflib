[**@saflib/analytics-service**](../index.md)

---

# Type Alias: AnalyticsConsentResolver

> **AnalyticsConsentResolver** = (`userId`) => `boolean`

Whether a user has agreed to product analytics. Products whose users opt in
(or out) register a resolver; without one, every user counts as consented,
which keeps products that don't ask behaving as before.

Must answer synchronously, because `capture` is synchronous. A product
typically loads the user's preference once per request (in middleware) and
reads it back here.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `userId`  | `string` |

## Returns

`boolean`
