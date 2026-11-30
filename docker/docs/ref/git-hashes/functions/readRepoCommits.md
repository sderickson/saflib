[**@saflib/docker**](../../index.md)

---

# Function: readRepoCommits()

> **readRepoCommits**(`cwd?`): `object`

HEAD commits of the product repo enclosing `cwd` and of saflib, each with a
`-dirty` suffix when that repo has uncommitted changes; `"unknown"` when a
repo or its HEAD cannot be read.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `cwd?`    | `string` |

## Returns

`object`

### root

> **root**: `string`

### saflib

> **saflib**: `string`
