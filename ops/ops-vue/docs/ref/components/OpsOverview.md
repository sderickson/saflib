**@saflib/ops-vue**

---

# OpsOverview

The admin home page's content: one list of what needs attention, a status row per area (green, yellow, red, or a neutral to-do; products add their own through tile providers on the server), the slowest and least available endpoints, and the last 24 hours as sparklines. Answers "is everything ok, and if not, where do I look?", so each row links to its detail page via `links`. Mount it as the admin's home route.

```ts
import OpsOverview from "@saflib/ops-vue/components/OpsOverview.vue";
```

Source: `components/OpsOverview.vue`

## Props

| Name  | Type                                                               | Default                | Required | Description                                                                                                   |
| ----- | ------------------------------------------------------------------ | ---------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| links | Partial&lt;Record&lt;string, RouteLocationRaw&gt;&gt; \| undefined | `&amp;#123;&amp;#125;` | no       | Where each tile leads, by tile key (`issues`, `jobs`, `whatsapp-inbox`, …), plus `metrics` and `diagnostics`. |
| repos | BuildRepoUrls \| undefined                                         | —                      | no       | Where each repo's commits live, for the build row's links.                                                    |
