# Overview

`@saflib/workflows-sdk` is the workflows engine's API client: TanStack Query
hooks for the routes in [`@saflib/workflows-spec`](../../spec/openapi.yaml), one
module per route. `requests/<group>/<op>.ts` matches the spec's
`routes/<group>/<op>.yaml` and workflows-http's `handlers/<group>/<op>.ts`.

Some modules carry more than one hook for their route: `runs/list-by-workflow`
also has the latest run per file for many files at once, and `runs/logs` has
`flattenRunLogPages` for showing its pages in order. `runs/events` follows a
run's event stream and refreshes the queries it affects.
`requests/drive/index.fakes.ts` has MSW handlers that stand in for the server's
run driver in component tests.

Each hook's interface is in the [reference](./ref/index.md).
