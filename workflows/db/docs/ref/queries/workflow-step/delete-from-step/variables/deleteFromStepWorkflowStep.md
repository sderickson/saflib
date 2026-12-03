[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: deleteFromStepWorkflowStep

> `const` **deleteFromStepWorkflowStep**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<`object`[], `never`\>\>

Invalidates step attempts from `from_step_index` onward so a go-to seek
doesn't falsely resume (engine `isResume`) or keep stale later-step
artifacts in the `copiedFiles` merge.

## Parameters

| Parameter | Type                                                                                      |
| --------- | ----------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                  |
| `params`  | [`DeleteFromStepWorkflowStepParams`](../type-aliases/DeleteFromStepWorkflowStepParams.md) |

## Returns

`Promise`\<`ReturnsError`\<`object`[], `never`\>\>
