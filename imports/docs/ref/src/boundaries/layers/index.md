[**@saflib/imports**](../../../index.md)

---

# src/boundaries/layers

## Interfaces

| Interface                                  | Description |
| ------------------------------------------ | ----------- |
| [LayerFinding](interfaces/LayerFinding.md) | -           |
| [LayerPackage](interfaces/LayerPackage.md) | -           |

## Type Aliases

| Type Alias                             | Description |
| -------------------------------------- | ----------- |
| [LayerRule](type-aliases/LayerRule.md) | -           |

## Variables

| Variable                                     | Description                                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| [LAYER\_IMPORTS](variables/LAYER_IMPORTS.md) | What each kind may import from the product (same-kind imports: see siblings). |

## Functions

| Function                                                            | Description                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [checkIntegrationInternals](functions/checkIntegrationInternals.md) | Client code in an integration package importing the database or `state/`.                                                                                                                                                                                                                                               |
| [checkLayerEdge](functions/checkLayerEdge.md)                       | The layer rule a runtime dependency `from` → `to` breaks, if any. `subpath` is the imported path within `to` (undefined for a declared dependency with no import yet).                                                                                                                                                  |
| [featureInProduct](functions/featureInProduct.md)                   | The feature of a package at `relativeDir` (posix, relative to its product root): its first directory, or `""` directly in the product root, unless `saf.feature` (`override`) names one. Pure, for callers that read packages from somewhere other than the filesystem (e.g. a git commit).                             |
| [isIntegrationClientFile](functions/isIntegrationClientFile.md)     | An integration package's client code: `client.ts`, `calls/**`, `bin/**`.                                                                                                                                                                                                                                                |
| [pairedSpecDir](functions/pairedSpecDir.md)                         | The spec directory an http or sdk package serves: `<dir>/<prefix>http` and `<dir>/<prefix>sdk` pair with `<dir>/<prefix>spec`. Undefined when the directory name doesn't end in `http` or `sdk`.                                                                                                                        |
| [resolveFeature](functions/resolveFeature.md)                       | A package's feature: the first directory under its product root (the nearest ancestor with a `service/` directory), or `""` for packages directly in the product root. `saf.feature` overrides it. Without a product root, the package's parent directory is its feature, nothing is core, and layer rules don't apply. |
