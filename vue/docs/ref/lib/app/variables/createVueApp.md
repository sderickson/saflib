[**@saflib/vue**](../../../index.md)

---

# Variable: createVueApp

> `const` **createVueApp**: (`Application`, `{ router, vuetifyConfig, callback, i18nMessages, asyncPageError, mfaRequiredHref, }?`) => `App`

Wrapper around vue's `createApp` function. Handles SAF-required plugins.

Sets up:

- Vuetify
- Vue Router
- Tanstack Query
- Vue I18n

Mutation errors are shown in the snackbar by default. With a router, a tab
left open across a deploy reloads into the new build when a page it hasn't
loaded yet is gone (see installStaleBuildReload).

## Parameters

| Parameter                                                                              | Type                                                          |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `Application`                                                                          | `Component`                                                   |
| `{ router, vuetifyConfig, callback, i18nMessages, asyncPageError, mfaRequiredHref, }?` | [`CreateVueAppOptions`](../interfaces/CreateVueAppOptions.md) |

## Returns

`App`
