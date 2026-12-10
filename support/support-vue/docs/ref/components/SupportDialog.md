**@saflib/support-vue**

---

# SupportDialog

The support dialog: the user writes a subject and message, chooses email updates, can attach screenshots or PDFs (uploaded once the ticket is filed). The page's context (route, app version, what products add) is collected when the dialog opens and sent with the ticket for staff; the user isn't shown it. Place it once in an app's layout and open it with `v-model` (from a help button or menu item). Products add context with `configureSupport` and `useSupportContext` (`@saflib/support-vue/composables/support-context`). Bind `v-model` to `useSupportDialog().isOpen` so pages can open it (with a prefill) too.

```ts
import SupportDialog from "@saflib/support-vue/components/SupportDialog.vue";
```

Source: `components/SupportDialog.vue`

## Models

| Name       | Type    | Default | Required | Description                 |
| ---------- | ------- | ------- | -------- | --------------------------- |
| modelValue | boolean | —       | yes      | Whether the dialog is open. |

## Props

| Name       | Type                                                                                      | Default | Required | Description                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| ticketLink | (id: string) =&gt; RouteLocationRaw; ticketHref?: (id: string) =&gt; string; \| undefined | —       | no       | Where "View request" goes after sending, in this app's router.                                                  |
| ticketHref | ((id: string) =&gt; string) \| undefined                                                  | —       | no       | The same as a full URL, when the ticket page is in another app (the account app). Omit both to hide the button. |

## Emits

| Name    | Payload      | Description |
| ------- | ------------ | ----------- |
| created | [id: string] | —           |

## Slots

| Name | Bindings | Description                                                        |
| ---- | -------- | ------------------------------------------------------------------ |
| help | any      | Other ways to reach support, under the form (a phone number, say). |
