[**@saflib/imports**](../../../../index.md)

---

# Function: listGitIgnoredPackageDirectories()

> **listGitIgnoredPackageDirectories**(`rootDir`, `packageDirs`): `Set`\<`string`\>

Batch `git check-ignore` for many package dirs under one repo root.
Returns absolute paths that are ignored. One spawn per repository instead
of one per package.

Paths inside a git submodule (e.g. a vendored `saflib/`) are checked by
that submodule's repository: `git check-ignore` exits with an error for the
whole batch if any path is inside a submodule.

## Parameters

| Parameter     | Type                   |
| ------------- | ---------------------- |
| `rootDir`     | `string`               |
| `packageDirs` | `Iterable`\<`string`\> |

## Returns

`Set`\<`string`\>
