[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: listByRunWorkflowStep

> `const` **listByRunWorkflowStep**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<`object`[], `never`\>\>

Ordered by `step_index` so callers can fold accumulated state (e.g. copied files).

## Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                        |
| `params`  | [`ListByRunWorkflowStepParams`](../type-aliases/ListByRunWorkflowStepParams.md) |

## Returns

`Promise`\<`ReturnsError`\<`object`[], `never`\>\>
