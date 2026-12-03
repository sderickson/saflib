[**@saflib/workflows**](../../index.md)

---

# Function: revertUncommittedChanges()

> **revertUncommittedChanges**(`cwd`): `Promise`\<`void`\>

Discards every unstaged change (tracked + untracked) in `cwd`'s _whole
repo_, back to the index: `git checkout -- .` + `git clean -fd` from the
repo root. Staged work (earlier steps' checkpoints) is kept. No-op when
`cwd` isn't a git repo.

DESTRUCTIVE, and repo-wide: since every successful step stages its work
(see `stageCheckpoint`), this is meant to discard exactly what the _last_
(failed) step attempt itself changed — but it has no way to distinguish
that from any other uncommitted work sitting in the same checkout at
the same time (a manual edit, a different concurrently-running run).
Only call this right before retrying a step that just failed, on a
checkout you're confident nothing else is concurrently editing.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `cwd`     | `string` |

## Returns

`Promise`\<`void`\>
