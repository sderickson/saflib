**@saflib/vue**

---

# AdminToolbar

An admin page's controls in one row: the main field (usually search) grows, icon actions sit on the right, and anything else folds into a filter panel behind a filter button (badged with how many filters are set; it starts open when any are).

```ts
import AdminToolbar from "@saflib/vue/components/admin/AdminToolbar.vue";
```

Source: `components/admin/AdminToolbar.vue`

## Props

| Name          | Type                | Default                                              | Required | Description |
| ------------- | ------------------- | ---------------------------------------------------- | -------- | ----------- |
| label         | string \| undefined | `saflib_vue_component_strings.admin_toolbar.filters` | no       | —           |
| activeFilters | number \| undefined | `0`                                                  | no       | —           |

## Slots

| Name    | Bindings     | Description |
| ------- | ------------ | ----------- |
| default | &#123;&#125; | —           |
| actions | &#123;&#125; | —           |
| filters | &#123;&#125; | —           |
