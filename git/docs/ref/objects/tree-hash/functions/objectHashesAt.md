[**@saflib/git**](../../../index.md)

---

# Function: objectHashesAt()

> **objectHashesAt**(`repoRoot`, `treeish`, `paths`): `ReturnsError`\<`Map`\<`string`, `string` \| `null`\>, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>

Batch form of [treeHash](treeHash.md): the object hash of every path at `treeish`
(a commit or tree) in one `ls-tree` call. Missing paths map to `null`.
A submodule path maps to its gitlink — the submodule commit it points at.
(`ls-tree` rather than `cat-file --batch-check`, which reports gitlinks as
missing because the submodule's commit isn't in this repo's object store.)

## Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `repoRoot` | `string`            |
| `treeish`  | `string`            |
| `paths`    | readonly `string`[] |

## Returns

`ReturnsError`\<`Map`\<`string`, `string` \| `null`\>, [`GitCommandError`](../../../errors/git-command-error/classes/GitCommandError.md)\>
