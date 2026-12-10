[**@saflib/support-vue**](../../index.md)

---

# composables/support-dialog

## Interfaces

| Interface                                                  | Description                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------- |
| [SupportDialogPrefill](interfaces/SupportDialogPrefill.md) | Text to start the dialog with, e.g. a subject for "Request a form". |

## Functions

| Function                                          | Description                                                                                                                                                                                                                                                     |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [useSupportDialog](functions/useSupportDialog.md) | The app's one support dialog, shared: the layout binds `<SupportDialog v-model="isOpen" />` and anything else calls `open()` (a "contact support" link in a page, an error alert) instead of linking to a page. Pass a prefill to start the subject or message. |
