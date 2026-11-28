[**@saflib/node-log-db**](../../index.md)

---

# Variable: listLogGroups

> `const` **listLogGroups**: (`dbKey`, `params`) => `Promise`\<[`ListLogGroupsResult`](../type-aliases/ListLogGroupsResult.md)\>

Log lines grouped by what they belong to (a request, job delivery, cron
tick or process start), newest group first. Filters pick which groups to
show; counts and the title are over all of a group's lines. Lines with no
context come back as single-line groups. Keyset pagination on the newest
line id.

## Parameters

| Parameter | Type                                                          |
| --------- | ------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                      |
| `params`  | [`ListLogGroupsParams`](../interfaces/ListLogGroupsParams.md) |

## Returns

`Promise`\<[`ListLogGroupsResult`](../type-aliases/ListLogGroupsResult.md)\>
