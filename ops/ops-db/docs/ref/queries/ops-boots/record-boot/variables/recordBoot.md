[**@saflib/ops-db**](../../../../index.md)

---

# Variable: recordBoot

> `const` **recordBoot**: (`dbKey`, `params`) => `Promise`\<[`RecordBootResult`](../type-aliases/RecordBootResult.md)\>

Record a process start. `new_build` is true when the build or release
differs from the previous start of the same service (or there is none).

## Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `dbKey`   | `symbol`                                                  |
| `params`  | [`RecordBootParams`](../type-aliases/RecordBootParams.md) |

## Returns

`Promise`\<[`RecordBootResult`](../type-aliases/RecordBootResult.md)\>
