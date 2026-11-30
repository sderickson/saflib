[**@saflib/docker**](../index.md)

---

# builds

## Interfaces

| Interface                                            | Description                                                                                                                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Build](interfaces/Build.md)                         | One buildable image. Identified by its build ref, `<npm-package-name>/builds/<name>`.                                                                                                                                                                         |
| [BuildConfig](interfaces/BuildConfig.md)             | Optional `build.json` next to a build's `Dockerfile.template`.                                                                                                                                                                                                |
| [BuildSecretSource](interfaces/BuildSecretSource.md) | Where a build secret's value comes from: the environment variable `env`, else that key in `envFile` (a `KEY=value` file relative to the monorepo root). Secrets are passed to BuildKit (`RUN --mount=type=secret,id=…`) and are never part of the input hash. |

## Variables

| Variable                                                | Description |
| ------------------------------------------------------- | ----------- |
| [BUILDS\_DIR](variables/BUILDS_DIR.md)                  | -           |
| [DEFAULT\_BUILD\_NAME](variables/DEFAULT_BUILD_NAME.md) | -           |
| [TEMPLATE\_FILE](variables/TEMPLATE_FILE.md)            | -           |

## Functions

| Function                                            | Description                                                                                                                                                                                                                       |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [buildRef](functions/buildRef.md)                   | -                                                                                                                                                                                                                                 |
| [deriveImageName](functions/deriveImageName.md)     | `@scope/pkg` + build `default` → `scope-pkg`; other builds append their name (`@scope/pkg` + `prod/arm` → `scope-pkg-prod-arm`).                                                                                                  |
| [findBuild](functions/findBuild.md)                 | Resolves a user-supplied identifier — a build ref, or a bare package name (meaning its `default` build) — to a build.                                                                                                             |
| [listBuilds](functions/listBuilds.md)               | All builds in the monorepo: - a package-root `Dockerfile.template` is the package's `default` build; - every `builds/<name…>/Dockerfile.template` is build `<name…>` (nested names allowed, e.g. `builds/prod/arm` → `prod/arm`). |
| [sanitizeImageName](functions/sanitizeImageName.md) | A valid Docker image name derived from `raw`: lowercase, every run of characters other than `[a-z0-9]` collapsed to one `-` (Docker rejects names like `x-__y__` whose separators mix `-` and `_`).                               |
