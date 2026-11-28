[**@saflib/errors-vue**](../../../index.md)

---

# Function: reportUnhandledRejections()

> **reportUnhandledRejections**(`source`): `void`

Report promise rejections nobody handled (they never reach Vue's
errorHandler). Idempotent: installs one window listener per page.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `source`  | `string` |

## Returns

`void`
