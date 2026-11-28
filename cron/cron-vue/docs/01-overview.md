# @saflib/cron-vue

The admin page for cron jobs: each scheduled job's status and last and next run,
with a switch to enable or disable it. Add it to the admin SPA's routes:

```ts
import CronJobsAsync from "@saflib/cron-vue/pages/CronJobsAsync.vue";
```

It calls the product API (`api`), so mount the `@saflib/cron-http` router there
for the `/cron/*` routes. Spread `cron_vue_strings` (from `@saflib/cron-vue/strings`)
into the SPA's strings, and `cronVueMdiIconPaths` into its icon set.

See the [reference](./ref/index.md) for props.
