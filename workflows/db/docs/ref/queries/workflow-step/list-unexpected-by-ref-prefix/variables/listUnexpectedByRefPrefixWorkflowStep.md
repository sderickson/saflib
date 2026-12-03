[**@saflib/workflows-db**](../../../../index.md)

---

# Variable: listUnexpectedByRefPrefixWorkflowStep

> `const` **listUnexpectedByRefPrefixWorkflowStep**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`UnexpectedFilesStepRow`](../type-aliases/UnexpectedFilesStepRow.md)[], `never`\>\>

Steps with `unexpected_files`, from the most recent run of each
workflow_ref under the prefix. Earlier runs are left out: a re-run
replaces what an earlier one did, so its findings no longer apply.

## Parameters

| Parameter | Type                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                                                        |
| `params`  | [`ListUnexpectedByRefPrefixWorkflowStepParams`](../type-aliases/ListUnexpectedByRefPrefixWorkflowStepParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`UnexpectedFilesStepRow`](../type-aliases/UnexpectedFilesStepRow.md)[], `never`\>\>
