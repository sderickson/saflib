**@saflib/vue**

---

# AdminSection

A sidebar section made of several admin pages, one per tab (e.g. Logs: Server · Audit). Use it as the component of a parent route whose children are the pages; children may keep absolute paths, so existing links still work. Pages title themselves with AdminPageTitle, which steps aside here.

Source: `components/admin/AdminSection.vue`

## Props

| Name  | Type              | Default | Required | Description |
| ----- | ----------------- | ------- | -------- | ----------- |
| title | string            | —       | yes      | —           |
| tabs  | AdminSectionTab[] | —       | yes      | —           |

## Slots

| Name    | Bindings     | Description |
| ------- | ------------ | ----------- |
| actions | &#123;&#125; | —           |
