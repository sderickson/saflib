[**@saflib/review**](../../index.md)

---

# packages/package-manifests

## Interfaces

| Interface                                        | Description |
| ------------------------------------------------ | ----------- |
| [PackageManifest](interfaces/PackageManifest.md) | -           |

## Type Aliases

| Type Alias                                                               | Description |
| ------------------------------------------------------------------------ | ----------- |
| [LoadPackageManifestsResult](type-aliases/LoadPackageManifestsResult.md) | -           |

## Functions

| Function                                                          | Description                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [loadPackageManifests](functions/loadPackageManifests.md)         | Read every package.json at `commit_hash` and classify it.                      |
| [manifestByPackageName](functions/manifestByPackageName.md)       | -                                                                              |
| [manifestByRepoDirectory](functions/manifestByRepoDirectory.md)   | Repo-relative package directory → manifest (product_root + metrics.directory). |
| [packagesDependingOn](functions/packagesDependingOn.md)           | -                                                                              |
| [specPackageNamesFromDeps](functions/specPackageNamesFromDeps.md) | -                                                                              |
