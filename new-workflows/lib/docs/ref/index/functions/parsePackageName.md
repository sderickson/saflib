[**@saflib/new-workflows**](../../index.md)

---

# Function: parsePackageName()

> **parsePackageName**(`packageName`, `input?`): [`ParsePackageNameOutput`](../interfaces/ParsePackageNameOutput.md)

Breaks a package name `[@org/]service[-suffix]` into templating parts,
enforcing `requiredSuffix` if given.

## Parameters

| Parameter     | Type                                                              |
| ------------- | ----------------------------------------------------------------- |
| `packageName` | `string`                                                          |
| `input?`      | [`ParsePackageNameInput`](../interfaces/ParsePackageNameInput.md) |

## Returns

[`ParsePackageNameOutput`](../interfaces/ParsePackageNameOutput.md)
