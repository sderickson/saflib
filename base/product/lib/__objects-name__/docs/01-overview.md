# __package-name__

TODO: the business objects this package defines, and where they're stored and
returned.

An objects package is the one place a shape is defined when more than one layer
needs it. Nothing below HTTP imports a spec, so a shape the database stores and
the API returns lives here:

- The DB types a JSON column with it:
  `text("stats", { mode: "json" }).$type<Example>()`, importing
  `import type { Example } from "__package-name__/schemas/Example";`.
- An API spec aliases it with a pkg: ref:
  `$ref: "pkg:__package-name__/schemas/example.yaml"`.

Add a schema under `schemas/`, list it in `openapi.yaml`, then run
`npm run generate` for its types.

See the [reference](./ref/index.md).
