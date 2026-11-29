**@saflib/ops-vue**

---

# HealthPill

The admin top bar's health summary: "All clear" in green, or how many things need attention (yellow; red when any is bad), from the same digest as `OpsOverview`. Put it in the admin layout's app bar so problems show from any page, and point `to` at the page with `OpsOverview` so a click explains it. Renders nothing until the digest loads.

```ts
import HealthPill from "@saflib/ops-vue/components/HealthPill.vue";
```

Source: `components/HealthPill.vue`

## Props

| Name | Type                          | Default | Required | Description                                                            |
| ---- | ----------------------------- | ------- | -------- | ---------------------------------------------------------------------- |
| to   | RouteLocationRaw \| undefined | —       | no       | Where a click goes: usually the admin home, which shows `OpsOverview`. |
