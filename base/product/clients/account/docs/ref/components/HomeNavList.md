**@saflib/base-account-spa**

---

# HomeNavList

```ts
import HomeNavList from "@saflib/base-account-spa/pages/home/HomeNavList.vue";
```

Source: `pages/home/HomeNavList.vue`

## Props

| Name   | Type                                                                   | Default | Required | Description                                                                                  |
| ------ | ---------------------------------------------------------------------- | ------- | -------- | -------------------------------------------------------------------------------------------- |
| items  | AccountHomeNavItem[]                                                   | —       | yes      | —                                                                                            |
| badges | Partial&lt;Record&lt;AccountHomeNavItemId, number&gt;&gt; \| undefined | —       | no       | A count to show beside an item (e.g. unread support replies); zero or missing shows nothing. |
