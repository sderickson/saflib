# @saflib/jobs-vue

The admin page for background jobs: the queue, each job's attempts and chain,
and bulk retry or cancel. Add it to the admin SPA's routes:

```ts
import JobsAsync from "@saflib/jobs-vue/pages/JobsAsync.vue";
```

It calls the product API (`api`), so mount `createJobsRouter` from
`@saflib/jobs-http` there. Spread `jobs_vue_strings` (from `@saflib/jobs-vue/strings`) into the
SPA's strings, and `jobsVueMdiIconPaths` into its icon set.

See the [reference](./ref/index.md) for props.
