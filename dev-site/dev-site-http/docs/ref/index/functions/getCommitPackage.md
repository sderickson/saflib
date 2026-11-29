[**@saflib/dev-site-http**](../../index.md)

---

# Function: getCommitPackage()

> **getCommitPackage**(`dbKey`, `hash`, `package_name`, `repo`): `Promise`\<`GetCommitPackageResult`\>

Package-scoped commit detail for the checkout Spec panel.
Assembles exports/tests only under that package's directory.

## Parameters

| Parameter      | Type              |
| -------------- | ----------------- |
| `dbKey`        | `symbol`          |
| `hash`         | `string`          |
| `package_name` | `string`          |
| `repo`         | `RepoReadOptions` |

## Returns

`Promise`\<`GetCommitPackageResult`\>
