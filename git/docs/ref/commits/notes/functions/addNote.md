[**@saflib/git**](../../../index.md)

---

# Function: addNote()

> **addNote**(`repoRoot`, `options`): `ReturnsError`\<`true`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Writes `message` as `commit`'s note under `refs/notes/<ref>`, replacing
any earlier one. Notes annotate a commit without changing its hash.

## Parameters

| Parameter         | Type                                                            |
| ----------------- | --------------------------------------------------------------- |
| `repoRoot`        | `string`                                                        |
| `options`         | \{ `commit`: `string`; `message`: `string`; `ref`: `string`; \} |
| `options.commit`  | `string`                                                        |
| `options.message` | `string`                                                        |
| `options.ref`     | `string`                                                        |

## Returns

`ReturnsError`\<`true`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
