**@saflib/support-vue**

---

# SupportDialog

The support dialog: the user writes a subject and message, chooses email updates, and sees the context that will be attached, collected when the dialog opens and sent exactly as shown. Place it once in an app's layout and open it with `v-model` (from a help button or menu item). Products add context with `configureSupport` and `useSupportContext` (`@saflib/support-vue/composables/support-context`).

```ts
import SupportDialog from "@saflib/support-vue/components/SupportDialog.vue";
```

Source: `components/SupportDialog.vue`

## Models

| Name       | Type    | Default | Required | Description                 |
| ---------- | ------- | ------- | -------- | --------------------------- |
| modelValue | boolean | —       | yes      | Whether the dialog is open. |

## Props

| Name       | Type                                              | Default | Required | Description                                                                                      |
| ---------- | ------------------------------------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------ |
| ticketLink | (id: string) =&gt; RouteLocationRaw; \| undefined | —       | no       | Where "View request" goes after sending; omit to hide the button (e.g. outside the account app). |

## Emits

| Name    | Payload      | Description |
| ------- | ------------ | ----------- |
| created | [id: string] | —           |
