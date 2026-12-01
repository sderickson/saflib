[**@saflib/ops-db**](../../../../index.md)

---

# Variable: recordSecurityScan

> `const` **recordSecurityScan**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md), `never`\>\>

Record one security scan report. Returns the stored row.

## Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                  |
| `params`  | [`RecordSecurityScanParams`](../type-aliases/RecordSecurityScanParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md), `never`\>\>
