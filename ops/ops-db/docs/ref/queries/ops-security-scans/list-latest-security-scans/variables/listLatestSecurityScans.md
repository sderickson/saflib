[**@saflib/ops-db**](../../../../index.md)

---

# Variable: listLatestSecurityScans

> `const` **listLatestSecurityScans**: (`dbKey`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md)[], `never`\>\>

The latest report (by `ran_at`, then arrival) for each kind and target,
sorted by kind then target: the current state of every scan.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md)[], `never`\>\>
