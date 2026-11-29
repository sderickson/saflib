[**@saflib/new-workflows**](../../index.md)

---

# Function: commitIfDirty()

> **commitIfDirty**(`cwd`, `message`, `onTiming?`, `onStaged?`): `Promise`\<`boolean`\>

Commits every change (tracked + untracked) in `cwd`'s repo, if there are
any. No-op — not an error — when `cwd` isn't a git repo, or there's
nothing to commit. Returns whether a commit was actually made.

Always resolves to the repo _root_ first (via `findGitRoot`) rather than
operating from `cwd` directly: `git add -A`/`status` are repo-wide
regardless of cwd, but doing this consistently at the root keeps this
function's behavior independent of which subdirectory a workflow's `cd`
steps happen to have left it in.

## Parameters

| Parameter   | Type                            | Description                                                                                                                                                                                                      |
| ----------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cwd`       | `string`                        | -                                                                                                                                                                                                                |
| `message`   | `string`                        | -                                                                                                                                                                                                                |
| `onTiming?` | (`command`, `ms`) => `void`     | Called with each git command's duration, so callers can report slow commits.                                                                                                                                     |
| `onStaged?` | (`files`, `repoRoot`) => `void` | Called before committing with the staged files, relative to the repo root. Submodule pointer moves are left out: this checkout's submodules are shared with whatever else is running, so they aren't the step's. |

## Returns

`Promise`\<`boolean`\>
