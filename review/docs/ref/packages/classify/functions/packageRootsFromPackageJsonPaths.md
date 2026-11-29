[**@saflib/review**](../../../index.md)

---

# Function: packageRootsFromPackageJsonPaths()

> **packageRootsFromPackageJsonPaths**(`packageJsonPaths`, `nameByPath`): [`PackageRoot`](../interfaces/PackageRoot.md)[]

Build package roots from package.json paths in a git tree.
Longer directory prefixes win when assigning files to packages.

## Parameters

| Parameter          | Type                        |
| ------------------ | --------------------------- |
| `packageJsonPaths` | `string`[]                  |
| `nameByPath`       | `Map`\<`string`, `string`\> |

## Returns

[`PackageRoot`](../interfaces/PackageRoot.md)[]
