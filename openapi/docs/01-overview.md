# Overview

SAF uses [OpenAPI](https://www.openapis.org/what-is-openapi) to define and generate shared schemas and APIs across frontend and backend. This includes:

- API routes
- Business objects
- Product events

Packages using `@saflib/openapi` can generate:

- TypeScript types (`dist/openapi.d.ts` and per-operation/schema fragments)
- JSON schemas (`dist/openapi.json`) for runtime validation
- `dist/json-spec.ts`, which exports the package's complete document as `jsonSpec`

Each `dist/operations/<operationId>` module slices its operation out of `jsonSpec` when imported (`operationJsonSpec`), so no per-operation JSON is committed.

`dist/openapi.json` leaves out schema components that a package it builds on defines identically, listing them under `x-saf-external-components` (component name → owning package). `jsonSpec` merges them back in from the owners' own `jsonSpec`. Only packages that export `./json-spec` (pointing at `./dist/json-spec.ts`) can own components this way, so read a package's document through `jsonSpec` rather than `dist/openapi.json`.

Use [product/init](../../product/docs/workflows/init.md) to copy `base` into a new product. Use [openapi/init](./workflows/init.md) to scaffold an offshoot spec (+ sibling `*-test` package). Use [openapi/add-route](./workflows/route.md), [add-schema](./workflows/schema.md), and [add-event](./workflows/add-event.md) to extend an existing spec.

## The `pkg:` Extension

SAF extends OpenAPI to support linking schemas across NPM packages. This way an API spec can be split by domain and product/platform without relying on brittle relative paths.

Cross-package schema `$ref`s can use a SAF `pkg:` convention resolved at generate time:

```yaml
schema:
  $ref: "pkg:@scope/product-offshoot-spec/openapi.yaml#/components/schemas/Widget"
```

The most common use of this is the shared error object which lives in `@saflib/openapi`.

```yaml
schema:
  $ref: "pkg:@saflib/openapi/schemas/error.yaml"
```

## Package structure

Where a spec package lives in the product tree — `{product}/service/spec`, offshoot slices, and how `http` / `sdk` depend on it — is described in [monorepo service layout](../../monorepo/docs/01-overview.md#service). The golden reference implementation is [`saflib/base`](../../base/product/docs/01-overview.md):

| Location                                                                                                                     | Package             | Role                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [`base/product/service/spec`](https://github.com/sderickson/saflib/blob/main/base/product/service/spec/)                     | `@saflib/base-spec` | Product API contract                                                                                               |
| [`base/product/service/test`](https://github.com/sderickson/saflib/blob/main/base/product/service/test/)                     | `@saflib/base-test` | Shared schema factories for tests                                                                                  |
| [`base/product/__offshoot-name__/spec`](https://github.com/sderickson/saflib/blob/main/base/product/__offshoot-name__/spec/) | (offshoot spec)     | Bounded feature slice; served and validated by the offshoot's own http package (the core spec never references it) |

The helpers and types this package exports (such as `ExtractRequestBody` and `castJson`) are in the [reference](./ref/index.md).
