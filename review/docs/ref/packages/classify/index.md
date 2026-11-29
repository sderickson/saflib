[**@saflib/review**](../../index.md)

---

# packages/classify

## Interfaces

| Interface                                | Description |
| ---------------------------------------- | ----------- |
| [PackageRoot](interfaces/PackageRoot.md) | -           |

## Variables

| Variable                                     | Description                                                                                                                               |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [EXCLUDE\_DIRS](variables/EXCLUDE_DIRS.md)   | File/path helpers for inventory (git-tree paths, no checkout). Package _kind_ lives in `@saflib/monorepo` (`saf.kind` / identifier deps). |
| [EXCLUDE\_FILES](variables/EXCLUDE_FILES.md) | -                                                                                                                                         |
| [SOURCE\_EXTS](variables/SOURCE_EXTS.md)     | Extensions counted as source for LOC / export / test extraction.                                                                          |

## Functions

| Function                                                                          | Description                                                                                                                                                            |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [countLines](functions/countLines.md)                                             | -                                                                                                                                                                      |
| [extOf](functions/extOf.md)                                                       | -                                                                                                                                                                      |
| [isScaffoldTemplatePath](functions/isScaffoldTemplatePath.md)                     | Workflow scaffold placeholders (e.g. `handlers/__group-name__/`), not real product code. Double-underscore path segments mark copy-paste templates from SAF workflows. |
| [isSourcePath](functions/isSourcePath.md)                                         | -                                                                                                                                                                      |
| [isTestSourcePath](functions/isTestSourcePath.md)                                 | Heuristic: _.test._ / _.spec._ / _.fixture(s)._ / _.test-helpers._, or under test/fixture/testing dirs.                                                                |
| [packageForPath](functions/packageForPath.md)                                     | Assign a file path to the longest matching package directory prefix.                                                                                                   |
| [packageRootsFromPackageJsonPaths](functions/packageRootsFromPackageJsonPaths.md) | Build package roots from package.json paths in a git tree. Longer directory prefixes win when assigning files to packages.                                             |
| [parsePackageName](functions/parsePackageName.md)                                 | -                                                                                                                                                                      |
| [sdkRequestFromSpecifier](functions/sdkRequestFromSpecifier.md)                   | `@scope/pkg/requests/orgs/list` → SDK package + request stem. Returns null when the specifier is not a `requests/` subpath import.                                     |
