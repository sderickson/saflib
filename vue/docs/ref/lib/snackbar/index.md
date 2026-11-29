[**@saflib/vue**](../../index.md)

---

# lib/snackbar

## Type Aliases

| Type Alias                                                       | Description                                                                                                                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ErrorSnackbarAction](type-aliases/ErrorSnackbarAction.md)       | Opens in the snackbar action area (not passed through to VSnackbar props).                                                                                           |
| [ErrorSnackbarQueueItem](type-aliases/ErrorSnackbarQueueItem.md) | Queue item for VSnackbarQueue: strings become `{ text }` internally; objects may include `action` for the error snackbar `#actions` slot only.                       |
| [ErrorSnackbarSlotItem](type-aliases/ErrorSnackbarSlotItem.md)   | Row as seen in `VSnackbarQueue` slots: string queue entries are coerced to `{ text }` before render. Vuetify merges in other snackbar props; those are ignored here. |
| [ShowErrorInput](type-aliases/ShowErrorInput.md)                 | -                                                                                                                                                                    |

## Variables

| Variable                                | Description                                                                                                                  |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [errors](variables/errors.md)           | -                                                                                                                            |
| [info](variables/info.md)               | -                                                                                                                            |
| [showError](variables/showError.md)     | -                                                                                                                            |
| [showInfo](variables/showInfo.md)       | -                                                                                                                            |
| [showWarning](variables/showWarning.md) | Something the user should know about that isn't a failure, e.g. a save that succeeded but changed some of what they entered. |
| [warnings](variables/warnings.md)       | -                                                                                                                            |
