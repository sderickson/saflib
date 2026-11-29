[**@saflib/ops-db**](../../../../index.md)

---

# Variable: pruneSecurityScans

> `const` **pruneSecurityScans**: (`dbKey`, `before`) => `Promise`\<`ReturnsError`\<`number`, `never`\>\>

Delete reports that ran before `before`, except each kind and target's
latest: a scan that stopped reporting keeps its last result, so it still
shows (and reads as stale). Returns how many were deleted.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `before`  | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<`number`, `never`\>\>
