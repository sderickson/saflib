[**@saflib/ops-db**](../../../../index.md)

---

# Variable: removeSecurityScanAck

> `const` **removeSecurityScanAck**: (`dbKey`, `id`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md), [`OpsSecurityScanAckNotFoundError`](../../../../index/classes/OpsSecurityScanAckNotFoundError.md)\>\>

Withdraw an acknowledgement, so its findings count again. Returns it.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanAckEntity`](../../../../index/interfaces/OpsSecurityScanAckEntity.md), [`OpsSecurityScanAckNotFoundError`](../../../../index/classes/OpsSecurityScanAckNotFoundError.md)\>\>
