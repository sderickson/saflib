[**@saflib/vue**](../../../index.md)

---

# Interface: CreateVueAppOptions

Options for createVueApp.

## Properties

### asyncPageError?

> `optional` **asyncPageError?**: `AsyncPageErrorComponent`

Replaces the default AsyncPageError in AsyncPage.

---

### callback?

> `optional` **callback?**: (`app`) => `void`

#### Parameters

| Parameter | Type               |
| --------- | ------------------ |
| `app`     | `App`\<`Element`\> |

#### Returns

`void`

---

### i18nMessages?

> `optional` **i18nMessages?**: [`I18nMessages`](../../strings/interfaces/I18nMessages.md)

---

### mfaRequiredHref?

> `optional` **mfaRequiredHref?**: `string`

Where to send someone when a page load fails with `MFA_REQUIRED`.
The default error alert shows this as a "Set up MFA" link.

---

### router?

> `optional` **router?**: `RouterClassic`

---

### vuetifyConfig?

> `optional` **vuetifyConfig?**: `VuetifyOptions`
