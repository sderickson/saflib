[**@saflib/rate-limit**](../index.md)

---

# Interface: RateLimitStore

Where window counts live. Synchronous on purpose: limits are checked on
the request path, and both stores (memory, better-sqlite3) are synchronous.

## Methods

### get()

> **get**(`key`, `windowStart`): `number`

`key`'s count in the window starting at `windowStart` (0 if none).

#### Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `key`         | `string` |
| `windowStart` | `number` |

#### Returns

`number`

---

### increment()

> **increment**(`key`, `windowStart`): `number`

Add one to `key`'s count in the window starting at `windowStart`; returns the new count.

#### Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `key`         | `string` |
| `windowStart` | `number` |

#### Returns

`number`

---

### prune()

> **prune**(`before`): `void`

Forget windows that started before `before`.

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `before`  | `number` |

#### Returns

`void`
