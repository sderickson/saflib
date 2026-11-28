**@saflib/ops-vue**

---

# OpsOverview

```ts
import OpsOverview from "@saflib/ops-vue/components/OpsOverview.vue";
```

Source: `components/OpsOverview.vue`

## Props

| Name  | Type                                                                | Default                | Required | Description                                                                                                   |
| ----- | ------------------------------------------------------------------- | ---------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| links | Partial&lt;Record&lt;string, string \| et \| X&gt;&gt; \| undefined | `&amp;#123;&amp;#125;` | no       | Where each tile leads, by tile key (`issues`, `jobs`, `whatsapp-inbox`, …), plus `metrics` and `diagnostics`. |
| repos | BuildRepoUrls \| undefined                                          | —                      | no       | —                                                                                                             |
