[**@saflib/support-vue**](../../index.md)

---

# composables/support-context

## Interfaces

| Interface                                      | Description                                                                       |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| [SupportContext](interfaces/SupportContext.md) | What a ticket carries: the library's defaults and the product's own values.       |
| [SupportOptions](interfaces/SupportOptions.md) | App-wide support settings; see [configureSupport](functions/configureSupport.md). |

## Type Aliases

| Type Alias                                                   | Description                      |
| ------------------------------------------------------------ | -------------------------------- |
| [SupportContextValues](type-aliases/SupportContextValues.md) | A JSON object of context values. |

## Functions

| Function                                                    | Description                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [collectSupportContext](functions/collectSupportContext.md) | Collect the context a ticket would be filed with right now: the defaults (route, app version, browser, viewport, locale, time zone) and the product's values. The support dialog shows this object and sends it as is.                                                        |
| [configureSupport](functions/configureSupport.md)           | Set the app-wide support options. Call once at startup, before the support dialog can open. Calling again replaces them.                                                                                                                                                      |
| [useSupportContext](functions/useSupportContext.md)         | Attach values to tickets filed while the calling component is mounted, e.g. the record a page shows: `useSupportContext(() => ({ record_id: id.value }))`. The getter runs when the dialog opens; its keys are merged into `product` after the app-wide ones, in mount order. |
