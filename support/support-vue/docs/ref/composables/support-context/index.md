[**@saflib/support-vue**](../../index.md)

---

# composables/support-context

## Functions

| Function                                            | Description                                                                                                                                                                                                                                                                   |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureSupport](functions/configureSupport.md)   | Set the app-wide support options: `appVersion` (shown as `app_version`) and `collectContext`, values attached to every ticket. Call once at startup, before the support dialog can open. Calling again replaces them.                                                         |
| [useSupportContext](functions/useSupportContext.md) | Attach values to tickets filed while the calling component is mounted, e.g. the record a page shows: `useSupportContext(() => ({ record_id: id.value }))`. The getter runs when the dialog opens; its keys are merged into `product` after the app-wide ones, in mount order. |
