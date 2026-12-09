[**@saflib/support-http**](../../../index.md)

---

# Function: hitWriteLimit()

> **hitWriteLimit**(`limiter`, `userId`): `void`

Count one ticket or reply against the user's hourly limit; 429 when over.

## Parameters

| Parameter     | Type                           |
| ------------- | ------------------------------ |
| `limiter`     | \{ `hit`(`key`): `boolean`; \} |
| `limiter.hit` | (`key`) => `boolean`           |
| `userId`      | `string`                       |

## Returns

`void`
