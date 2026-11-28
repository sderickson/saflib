[**@saflib/errors-db**](../../index.md)

---

# Variable: setIssueStatus

> `const` **setIssueStatus**: (`dbKey`, `id`, `p`) => `Promise`\<[`SetIssueStatusResult`](../type-aliases/SetIssueStatusResult.md)\>

Triage: resolve, ignore (optionally until a time), or reopen.

## Parameters

| Parameter | Type                                                              |
| --------- | ----------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                          |
| `id`      | `string`                                                          |
| `p`       | [`SetIssueStatusParams`](../type-aliases/SetIssueStatusParams.md) |

## Returns

`Promise`\<[`SetIssueStatusResult`](../type-aliases/SetIssueStatusResult.md)\>
