# Overview

`@saflib/jobs-sdk` is the jobs API's client: TanStack Query hooks for
the routes in [`@saflib/jobs-spec`](../../jobs-spec/openapi.yaml), one
module per route. `requests/<group>/<op>.ts` matches the spec's
`routes/<group>/<op>.yaml` and the handler of the same name, so the review's
route cards show them together.

The hooks call the product API host (`api`) through one shared client.
`@saflib/jobs-vue`'s admin page uses them. Enqueueing a job has no hook:
services call that route with a signed assertion, not the browser.

Each hook's interface is in the [reference](./ref/index.md).
