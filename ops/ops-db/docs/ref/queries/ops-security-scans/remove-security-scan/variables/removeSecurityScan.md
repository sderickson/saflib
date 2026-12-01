[**@saflib/ops-db**](../../../../index.md)

---

# Variable: removeSecurityScan

> `const` **removeSecurityScan**: (`dbKey`, `kind`, `target`) => `Promise`\<`ReturnsError`\<\{ `reports`: `number`; \}, [`OpsSecurityScanNotFoundError`](../../../../index/classes/OpsSecurityScanNotFoundError.md)\>\>

Forget a scan that no longer runs (a retired host or image): deletes all its
reports and acknowledgements. If it reports again it starts over. Returns
how many reports were deleted.

## Parameters

| Parameter | Type                                                          |
| --------- | ------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                      |
| `kind`    | `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"` |
| `target`  | `string`                                                      |

## Returns

`Promise`\<`ReturnsError`\<\{ `reports`: `number`; \}, [`OpsSecurityScanNotFoundError`](../../../../index/classes/OpsSecurityScanNotFoundError.md)\>\>
