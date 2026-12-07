# Overview

`@saflib/email-sdk` is the email API's client: TanStack Query hooks for
the routes in [`@saflib/email-spec`](../../email-spec/openapi.yaml), one
module per route. `requests/<group>/<op>.ts` matches the spec's
`routes/<group>/<op>.yaml` and the handler of the same name, so the review's
route cards show them together.

The hooks call the product API host (`api`) through one shared client.
`@saflib/email-vue`'s pages use them. The Kratos courier route has no hook:
only Kratos calls it.

Each hook's interface is in the [reference](./ref/index.md).
