[**@saflib/ops-http**](../../index.md)

---

# Function: createFixedWindowLimiter()

> **createFixedWindowLimiter**(`options`): [`FixedWindowLimiter`](../interfaces/FixedWindowLimiter.md)

Fixed windows aligned to multiples of `windowMs` (so every process agrees
on where a window starts). A key can see up to 2× `limit` across a window
boundary, the usual fixed-window trade for one counter per key.

## Parameters

| Parameter | Type                        |
| --------- | --------------------------- |
| `options` | `FixedWindowLimiterOptions` |

## Returns

[`FixedWindowLimiter`](../interfaces/FixedWindowLimiter.md)
