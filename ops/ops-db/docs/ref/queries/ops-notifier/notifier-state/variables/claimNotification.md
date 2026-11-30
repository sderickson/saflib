[**@saflib/ops-db**](../../../../index.md)

---

# Variable: claimNotification

> `const` **claimNotification**: (`dbKey`, `p`) => `Promise`\<[`ClaimNotificationResult`](../type-aliases/ClaimNotificationResult.md)\>

Claim the right to send one notification covering (expectedCursor, now].
Moves the cursor to `now` and counts the send. Compare-and-swap on the
cursor, so only one process (e.g. one blue-green color) wins.

## Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                              |
| `p`       | [`ClaimNotificationParams`](../interfaces/ClaimNotificationParams.md) |

## Returns

`Promise`\<[`ClaimNotificationResult`](../type-aliases/ClaimNotificationResult.md)\>
