[**@saflib/support-vue**](../../../index.md)

---

# Function: useSupportDialog()

> **useSupportDialog**(): `object`

The app's one support dialog, shared: the layout binds
`<SupportDialog v-model="isOpen" />` and anything else calls `open()`
(a "contact support" link in a page, an error alert) instead of linking
to a page. Pass a prefill to start the subject or message.

## Returns

### isOpen

> **isOpen**: `Ref`\<`boolean`\>

Whether the dialog is open; bind it with `v-model`.

### open

> **open**: (`start?`) => `void`

Open the dialog, optionally with a subject or message to start from.

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `start?`  | [`SupportDialogPrefill`](../interfaces/SupportDialogPrefill.md) |

#### Returns

`void`

### prefill

> **prefill**: `Ref`\<[`SupportDialogPrefill`](../interfaces/SupportDialogPrefill.md)\>

What the dialog starts with when it next opens; it takes and clears it.
