# Overview

`@saflib/sdk` is the **platform library** for TanStack Query clients, MSW fakes, and shared Vue components tied to an OpenAPI contract. SPAs import the SDK for making calls to the service backend.

Layout and naming for service packages are in [monorepo — `service/`](../../monorepo/docs/01-overview.md#service). The golden product SDK is [`base/product/service/sdk`](https://github.com/sderickson/saflib/blob/main/base/product/service/sdk/).

Use [sdk/add-query](./workflows/add-query.md) and [sdk/add-mutation](./workflows//add-mutation.md) to create TanStack functions, and [sdk/add-component](./workflows/add-component.md) for standalone components.

## What this package provides

| Export                                                                                                                                          | Role                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`createSafClient`](./ref/@saflib/sdk/variables/createSafClient.md) / [`handleClientMethod`](./ref/@saflib/sdk/variables/handleClientMethod.md) | Typed [`openapi-fetch`](https://openapi-ts.dev/openapi-fetch/) client with CSRF, subdomain routing, and TanStack error typing                            |
| [`createTanstackQueryClient`](./ref/@saflib/sdk/variables/createTanstackQueryClient.md)                                                         | Default QueryClient (stale time, selective retries) for SPAs                                                                                             |
| [`useDownload`](./ref/@saflib/sdk/functions/useDownload.md)                                                                                     | Cookie-authenticated file downloads                                                                                                                      |
| [`createCredentialsEventSource`](./ref/@saflib/sdk/functions/createCredentialsEventSource.md)                                                   | Cookie-authenticated SSE (cross-subdomain)                                                                                                               |
| [`./testing`](./ref/@saflib/sdk/testing/index.md)                                                                                               | [`withVueQuery`](./ref/@saflib/sdk/testing/functions/withVueQuery.md), [`typedCreateHandler`](./ref/@saflib/sdk/testing/variables/typedCreateHandler.md) |
| [`./testing/mock`](./03-testing.md#msw-and-fakes)                                                                                               | Vitest + MSW `setupMockServer` helper                                                                                                                    |
| [`./components`](https://github.com/sderickson/saflib/tree/main/sdk/components)                                                                 | Cross-product shared components (e.g. [`AddressForm`](https://github.com/sderickson/saflib/blob/main/sdk/components/address-form/AddressForm.vue))       |
| [`./workflows`](./workflows/index.md)                                                                                                           | Scaffold and extend product SDK packages                                                                                                                 |

## The product API's host

Library SDKs (users, jobs, cron, support, audit, ops, analytics, ...) call
the product's API at `api.<domain>`. A product whose API is elsewhere, such
as a satellite's `api.<name>.<owner domain>` or an API at `accounts.<domain>`,
sets it once at startup with
[`configureApiSubdomain`](./ref/@saflib/sdk/variables/configureApiSubdomain.md),
or with `createSpaMain`'s `apiSubdomain` option, which calls it.

One library can call another product's API instead: products that share
sign-in can keep one support history in the product that answers it, with
`libraryApiSubdomains: { support: "accounts" }` (the second argument of
`configureApiSubdomain`). That API has to accept the SPA's origin, and the
library SDK asks for its host with `getApiSubdomain("<library>")`.

See also [Requests](./02-requests.md), [Testing](./03-testing.md), and [Fakes](./04-fakes.md).
