**@saflib/ops-vue**

---

# TrafficChip

A small traffic gauge for the admin top bar: user-facing requests per minute over the last hour (from Prometheus), or this process's total since it started when Prometheus isn't configured. A tooltip says which. Pairs with `HealthPill`; hide it on narrow screens (`class="d-none d-md-flex"`).

```ts
import TrafficChip from "@saflib/ops-vue/components/TrafficChip.vue";
```

Source: `components/TrafficChip.vue`
