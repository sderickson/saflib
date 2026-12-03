[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: listDirectMessagesWorkflowLog

> `const` **listDirectMessagesWorkflowLog**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`WorkflowLogRow`](../../list-by-run/type-aliases/WorkflowLogRow.md)[], `never`\>\>

A run's direct (freeform) agent messages — the `agent-input` row that
follows each marker row — oldest first.

## Parameters

| Parameter | Type                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                        |
| `params`  | [`ListDirectMessagesWorkflowLogParams`](../type-aliases/ListDirectMessagesWorkflowLogParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`WorkflowLogRow`](../../list-by-run/type-aliases/WorkflowLogRow.md)[], `never`\>\>
