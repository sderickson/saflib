[**@saflib/ops-db**](../../../../index.md)

---

# Variable: recordDependencyCheck

> `const` **recordDependencyCheck**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsDependencyCheck`](../../../../index/interfaces/OpsDependencyCheck.md), `never`\>\>

Store a check and keep only the newest 30.

## Parameters

| Parameter             | Type                                                                      |
| --------------------- | ------------------------------------------------------------------------- |
| `dbKey`               | `symbol`                                                                  |
| `params`              | \{ `checkedAt`: `Date`; `lockfileHash`: `string`; `report`: `unknown`; \} |
| `params.checkedAt`    | `Date`                                                                    |
| `params.lockfileHash` | `string`                                                                  |
| `params.report`       | `unknown`                                                                 |

## Returns

`Promise`\<`ReturnsError`\<[`OpsDependencyCheck`](../../../../index/interfaces/OpsDependencyCheck.md), `never`\>\>
