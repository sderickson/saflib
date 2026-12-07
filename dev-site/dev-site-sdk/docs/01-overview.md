# Overview

`@saflib/dev-site-sdk` is the dev site's API client: TanStack Query hooks for
the routes in [`@saflib/dev-site-spec`](../../dev-site-spec/openapi.yaml), one
module per route. `requests/<group>/<op>.ts` matches the spec's
`routes/<group>/<op>.yaml` and dev-site-http's `handlers/<group>/<op>.ts`, so
the review's route cards and the checkout's route view show the three together.

Every hook takes the client's subdomain first: `""` (same origin) in the app,
a test subdomain in component tests. `requests/scan/index.fakes.ts` has MSW
handlers for the scan job API.

The workflows engine's routes, which dev-site-http also serves, have their own
client in `@saflib/workflows-sdk`.

Each hook's interface is in the [reference](./ref/index.md).
