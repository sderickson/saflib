**@saflib/vue**

---

# AdminPanel

The admin's content container: a white panel with a soft border and an optional header row (title, then counts or actions on the right). Put tables in it as-is; set `padded` for prose, forms and key/value lists. Styled by {@link AdminScope}.

```ts
import AdminPanel from "@saflib/vue/components/admin/AdminPanel.vue";
```

Source: `components/admin/AdminPanel.vue`

## Props

| Name     | Type                 | Default | Required | Description                                            |
| -------- | -------------------- | ------- | -------- | ------------------------------------------------------ |
| title    | string \| undefined  | —       | no       | —                                                      |
| subtitle | string \| undefined  | —       | no       | —                                                      |
| padded   | boolean \| undefined | —       | no       | Pad the body (off for tables, which run edge to edge). |

## Slots

| Name    | Bindings     | Description |
| ------- | ------------ | ----------- |
| title   | &#123;&#125; | —           |
| actions | &#123;&#125; | —           |
| default | &#123;&#125; | —           |
