[**@saflib/support-vue**](../../../index.md)

---

# Function: configureSupport()

> **configureSupport**(`next`): `void`

Set the app-wide support options: `appVersion` (shown as `app_version`)
and `collectContext`, values attached to every ticket. Call once at
startup, before the support dialog can open. Calling again replaces them.

## Parameters

| Parameter | Type             |
| --------- | ---------------- |
| `next`    | `SupportOptions` |

## Returns

`void`
