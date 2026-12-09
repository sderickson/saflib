[**@saflib/support-vue**](../../../index.md)

---

# Function: useSupportContext()

> **useSupportContext**(`getter`): `void`

Attach values to tickets filed while the calling component is mounted, e.g.
the record a page shows: `useSupportContext(() => ({ record_id: id.value }))`.
The getter runs when the dialog opens; its keys are merged into `product`
after the app-wide ones, in mount order.

## Parameters

| Parameter | Type                                                                    |
| --------- | ----------------------------------------------------------------------- |
| `getter`  | () => [`SupportContextValues`](../type-aliases/SupportContextValues.md) |

## Returns

`void`
