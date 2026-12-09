[**@saflib/support-vue**](../../../index.md)

---

# Interface: SupportOptions

App-wide support settings; see [configureSupport](../functions/configureSupport.md).

## Properties

### appVersion?

> `optional` **appVersion?**: `string`

Shown as `app_version` in the defaults, e.g. a build id or release tag.

---

### collectContext?

> `optional` **collectContext?**: () => [`SupportContextValues`](../type-aliases/SupportContextValues.md)

Extra values the product attaches to every ticket, collected when the dialog opens.

#### Returns

[`SupportContextValues`](../type-aliases/SupportContextValues.md)
