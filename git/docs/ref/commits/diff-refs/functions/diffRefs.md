[**@saflib/git**](../../../index.md)

---

# Function: diffRefs()

> **diffRefs**(`repoRoot`, `fromRef`, `toRef`, `options?`): `ReturnsError`\<\{ `text`: `string`; `truncated`: `boolean`; \}, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Unified diff between two refs (`git diff from...to`), optionally scoped with a pathspec.

## Parameters

| Parameter             | Type                                                  |
| --------------------- | ----------------------------------------------------- |
| `repoRoot`            | `string`                                              |
| `fromRef`             | `string`                                              |
| `toRef`               | `string`                                              |
| `options?`            | \{ `maxBytes?`: `number`; `pathPrefix?`: `string`; \} |
| `options.maxBytes?`   | `number`                                              |
| `options.pathPrefix?` | `string`                                              |

## Returns

`ReturnsError`\<\{ `text`: `string`; `truncated`: `boolean`; \}, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
