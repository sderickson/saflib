# Overview

`@saflib/docs` generates package documentation from TypeDoc, `vue-component-meta` (Vue SFC props/models/emits/slots/exposed), CLI `--help` output, workflow checklists, and env schemas.

Run `npm exec saf-docs generate` in a package to generate a `docs/` folder from types, workflows, bin commands, and more.

Spec and objects packages get no TypeDoc reference: their OpenAPI files (`openapi.yaml`, `routes/`, `schemas/`) are the documentation, and the types generated from them would only repeat it. In those packages `saf-docs generate` removes any `docs/ref` left over and writes only the other docs (env, CLI) the package has.

The commands are in the [CLI reference](./cli/index.md).
