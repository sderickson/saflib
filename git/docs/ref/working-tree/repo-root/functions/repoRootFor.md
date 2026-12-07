[**@saflib/git**](../../../index.md)

---

# Function: repoRootFor()

> **repoRootFor**(`path`): `ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

The root of the innermost git repository containing `path` — for a path
inside a submodule, the submodule's root. `path` need not exist; the
nearest existing ancestor directory is used.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

## Returns

`ReturnsError`\<`string`, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
