[**@saflib/support-vue**](../../../index.md)

---

# Function: collectSupportContext()

> **collectSupportContext**(`route?`): [`SupportContext`](../interfaces/SupportContext.md)

Collect the context a ticket would be filed with right now: the defaults
(route, app version, browser, viewport, locale, time zone) and the product's
values. The support dialog shows this object and sends it as is.

## Parameters

| Parameter | Type                                   |
| --------- | -------------------------------------- |
| `route?`  | `RouteLocationNormalizedLoadedGeneric` |

## Returns

[`SupportContext`](../interfaces/SupportContext.md)
