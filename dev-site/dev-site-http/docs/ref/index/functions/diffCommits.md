[**@saflib/dev-site-http**](../../index.md)

---

# Function: diffCommits()

> **diffCommits**(`dbKey`, `from_hash`, `to_hash`, `repo`): `Promise`\<`DiffCommitsResult`\>

Diff two analyzed commits. `from_hash` is the baseline ("before");
`to_hash` is the comparison ("after").

## Parameters

| Parameter   | Type              |
| ----------- | ----------------- |
| `dbKey`     | `symbol`          |
| `from_hash` | `string`          |
| `to_hash`   | `string`          |
| `repo`      | `RepoReadOptions` |

## Returns

`Promise`\<`DiffCommitsResult`\>
