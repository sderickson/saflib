# Overview

`@saflib/ops-sdk` is the ops API's client: TanStack Query hooks for the
routes in [`@saflib/ops-spec`](../../ops-spec/openapi.yaml), one module per
route. `requests/<group>/<op>.ts` matches the spec's `routes/<group>/<op>.yaml`
and ops-http's `handlers/<group>/<op>.ts`, so the review's route cards show
the three together. `@saflib/ops-vue`'s admin pages use them.

Routes only machines call (alert and log ingest, token exchange, scan
reports, backup maintenance, graph images) have no hook.

The hooks call the product API host, `api` by default. A product whose API
is elsewhere calls `configureOpsSdk({ apiSubdomain })` from `config/api-host`
once at startup.

Each hook's interface is in the [reference](./ref/index.md).
