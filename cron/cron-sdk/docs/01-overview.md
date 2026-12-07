# Overview

`@saflib/cron-sdk` is the cron API's client: TanStack Query hooks for the
routes in [`@saflib/cron-spec`](../../cron-spec/openapi.yaml), one module per
route. `requests/<group>/<op>.ts` matches the spec's `routes/<group>/<op>.yaml`
and cron-http's `handlers/<group>/<op>.ts`, so the review's route cards show
the three together.

The hooks call the product API host (`api`) through one shared client.
`@saflib/cron-vue`'s admin page uses them; another app can import them the
same way (`@saflib/cron-sdk/requests/cron/list`).

Each hook's interface is in the [reference](./ref/index.md).
