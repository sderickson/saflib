[**@saflib/ops-db**](../../../../index.md)

---

# Variable: listSecurityScanAcks

> `const` **listSecurityScanAcks**: (`dbKey`, `now`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md)[], `never`\>\>

Acknowledgements still in force at `now` (their `until` is later), sorted
by kind, target and rule. Lapsed ones are left out: their findings count
again.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `now?`    | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md)[], `never`\>\>
