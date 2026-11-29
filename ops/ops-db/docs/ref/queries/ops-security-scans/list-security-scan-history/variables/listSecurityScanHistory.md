[**@saflib/ops-db**](../../../../index.md)

---

# Variable: listSecurityScanHistory

> `const` **listSecurityScanHistory**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md)[], `never`\>\>

One scan's reports (a kind and a target), newest first, at most `limit` (default 50).

## Parameters

| Parameter       | Type                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `dbKey`         | `symbol`                                                                                                             |
| `params`        | \{ `kind`: `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"`; `limit?`: `number`; `target`: `string`; \} |
| `params.kind`   | `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"`                                                        |
| `params.limit?` | `number`                                                                                                             |
| `params.target` | `string`                                                                                                             |

## Returns

`Promise`\<`ReturnsError`\<[`OpsSecurityScanEntity`](../../../../index/interfaces/OpsSecurityScanEntity.md)[], `never`\>\>
