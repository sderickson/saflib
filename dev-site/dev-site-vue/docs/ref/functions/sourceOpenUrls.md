[**@saflib/dev-site-vue**](../index.md)

---

# Function: sourceOpenUrls()

> **sourceOpenUrls**(`repoRelativePath`, `options?`): `object`

## Parameters

| Parameter                | Type                                                                                                                                                                     | Description                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `repoRelativePath`       | `string`                                                                                                                                                                 | -                                                    |
| `options?`               | \{ `commit_hash?`: `string`; `github_repo?`: `string`; `githubRef?`: `string`; `ideScheme?`: `"cursor"` \| `"vscode"`; `line?`: `number`; `localRepoRoot?`: `string`; \} | -                                                    |
| `options.commit_hash?`   | `string`                                                                                                                                                                 | Used when githubRef is omitted (e.g. detached HEAD). |
| `options.github_repo?`   | `string`                                                                                                                                                                 | -                                                    |
| `options.githubRef?`     | `string`                                                                                                                                                                 | Branch, tag, or commit SHA for GitHub blob URLs.     |
| `options.ideScheme?`     | `"cursor"` \| `"vscode"`                                                                                                                                                 | -                                                    |
| `options.line?`          | `number`                                                                                                                                                                 | -                                                    |
| `options.localRepoRoot?` | `string`                                                                                                                                                                 | -                                                    |

## Returns

`object`

### github?

> `optional` **github?**: `string`

### ide?

> `optional` **ide?**: `string`
