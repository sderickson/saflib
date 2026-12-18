# Overview

`@saflib/support-sdk` is the support API's client: TanStack Query hooks for
the routes in [`@saflib/support-spec`](../../support-spec/openapi.yaml), one
module per route. `requests/<group>/<op>.ts` matches the spec's
`routes/<group>/<op>.yaml` and support-http's `handlers/<group>/<op>.ts`.

The hooks call the product API host (`api`) through one shared client.
`@saflib/support-vue`'s dialog and pages use them; another app can import
them the same way (`@saflib/support-sdk/requests/support/list-tickets`).
Mutations invalidate every ticket query, so the list and an open ticket
refresh together.

## One support history across products

When several products share sign-in, their users can keep one support
history: each product's SPAs send support requests to the product that
keeps the tickets: `createSpaMain`'s `libraryApiSubdomains: { support:
"<that product's API subdomain>" }` (or `configureApiSubdomain` from
`@saflib/sdk`).
That product's API has to accept the SPAs' origins (its
`CLIENT_SUBDOMAINS`); the session and CSRF cookies already work across
products, since both are set on the apex domain. Its admin is then where
staff answer every product's tickets.

Each hook's interface is in the [reference](./ref/index.md).
