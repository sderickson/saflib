[**@saflib/dev-site-vue**](../index.md)

---

# Function: resolveGithubSourceRef()

> **resolveGithubSourceRef**(`options`): `string`

Build links to open a repo path in GitHub and/or a local IDE.

`github_repo` is `owner/name`. `localRepoRoot` is an absolute host path to the
checkout (for `cursor://` / `vscode://` file URLs). Either may be omitted.

GitHub blob links prefer a branch/tag (`githubRef`). When omitted, fall back to
`commit_hash` (detached HEAD), then `main`.

## Parameters

| Parameter              | Type                                                                           |
| ---------------------- | ------------------------------------------------------------------------------ |
| `options`              | \{ `branch?`: `string`; `commit_hash?`: `string`; `fallbackRef?`: `string`; \} |
| `options.branch?`      | `string`                                                                       |
| `options.commit_hash?` | `string`                                                                       |
| `options.fallbackRef?` | `string`                                                                       |

## Returns

`string`
