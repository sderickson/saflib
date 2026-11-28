[**@saflib/imports**](../../../index.md)

---

# src/boundaries/check-boundaries

## Interfaces

| Interface                                                      | Description |
| -------------------------------------------------------------- | ----------- |
| [BoundaryViolation](interfaces/BoundaryViolation.md)           | -           |
| [CheckBoundariesOptions](interfaces/CheckBoundariesOptions.md) | -           |
| [CheckBoundariesResult](interfaces/CheckBoundariesResult.md)   | -           |
| [GraphPackageInfo](interfaces/GraphPackageInfo.md)             | -           |
| [PackageGraph](interfaces/PackageGraph.md)                     | -           |

## Type Aliases

| Type Alias                                                     | Description |
| -------------------------------------------------------------- | ----------- |
| [BoundaryViolationKind](type-aliases/BoundaryViolationKind.md) | -           |

## Variables

| Variable                                                               | Description                                                                                                                                         |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [DEFAULT\_DEV\_FILE\_PATTERNS](variables/DEFAULT_DEV_FILE_PATTERNS.md) | Files that only run in tests or tooling. Their workspace imports may be satisfied by `devDependencies`, and they are left out of the runtime graph. |

## Functions

| Function                                                      | Description                                                                                                                                                                                                                        |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [checkBoundaries](functions/checkBoundaries.md)               | -                                                                                                                                                                                                                                  |
| [findPackageCycles](functions/findPackageCycles.md)           | Strongly connected components with more than one package (or a self-loop), each sorted by name. Unlike enumerating individual cycles, the result does not depend on traversal order, so baseline keys stay stable as edges change. |
| [isDevFile](functions/isDevFile.md)                           | -                                                                                                                                                                                                                                  |
| [packageNameOfSpecifier](functions/packageNameOfSpecifier.md) | `@scope/name/sub` → `@scope/name`; `name/sub` → `name`.                                                                                                                                                                            |
| [subpathOfSpecifier](functions/subpathOfSpecifier.md)         | `@scope/pkg/schemas/Foo.ts` → `schemas/Foo`; `@scope/pkg` → `.`.                                                                                                                                                                   |
