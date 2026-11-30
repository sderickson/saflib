[**@saflib/ops-db**](../../../../index.md)

---

# Variable: ackSecurityScanRules

> `const` **ackSecurityScanRules**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md)[], `never`\>\>

Accept findings with these rules on one scan until `until`. A rule that's
already acknowledged gets the new note, date and who.

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                                    |
| `params`  | [`AckSecurityScanRulesParams`](../interfaces/AckSecurityScanRulesParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md)[], `never`\>\>
