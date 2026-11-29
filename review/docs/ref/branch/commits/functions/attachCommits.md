[**@saflib/review**](../../../index.md)

---

# Function: attachCommits()

> **attachCommits**(`items`, `commits`): `void`

Set `commits` on each item: the hashes (oldest first) of branch commits
that changed it.

## Parameters

| Parameter | Type                                                   |
| --------- | ------------------------------------------------------ |
| `items`   | [`ReviewItem`](../../types/interfaces/ReviewItem.md)[] |
| `commits` | [`BranchCommit`](../interfaces/BranchCommit.md)[]      |

## Returns

`void`
