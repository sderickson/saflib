[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: listBySessionRunWorkflowAgentTurn

> `const` **listBySessionRunWorkflowAgentTurn**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<`object`[], `never`\>\>

Every agent turn under one root run (its own steps and all nested children), oldest first.

## Parameters

| Parameter | Type                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                                |
| `params`  | [`ListBySessionRunWorkflowAgentTurnParams`](../type-aliases/ListBySessionRunWorkflowAgentTurnParams.md) |

## Returns

`Promise`\<`ReturnsError`\<`object`[], `never`\>\>
