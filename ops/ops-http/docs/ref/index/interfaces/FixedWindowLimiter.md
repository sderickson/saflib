[**@saflib/ops-http**](../../index.md)

---

# Interface: FixedWindowLimiter

## Methods

### blocked()

> **blocked**(`key`): `boolean`

`true` when `key` is already at its limit in the current window (does not count a hit).

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`boolean`

---

### hit()

> **hit**(`key`): `boolean`

Count one hit for `key`; `false` when the key is over its limit.

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`boolean`

---

### retryAfterSeconds()

> **retryAfterSeconds**(`key`): `number`

Seconds until `key`'s window resets.

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`number`
