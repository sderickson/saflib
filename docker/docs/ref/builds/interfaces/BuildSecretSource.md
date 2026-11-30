[**@saflib/docker**](../../index.md)

---

# Interface: BuildSecretSource

Where a build secret's value comes from: the environment variable `env`,
else that key in `envFile` (a `KEY=value` file relative to the monorepo
root). Secrets are passed to BuildKit (`RUN --mount=type=secret,id=…`) and
are never part of the input hash.

## Properties

### env

> **env**: `string`

---

### envFile?

> `optional` **envFile?**: `string`
