[**@saflib/support-db**](../../../../index.md)

---

# Variable: sendDraft

> `const` **sendDraft**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`SendDraftData`](../interfaces/SendDraftData.md), [`SupportDraftNotFoundError`](../../../../index/classes/SupportDraftNotFoundError.md)\>\>

Send a pending draft as a staff reply, in one transaction: adds the message,
moves the ticket along like any staff reply, and marks the draft sent.

## Parameters

| Parameter | Type                                                  |
| --------- | ----------------------------------------------------- |
| `dbKey`   | `symbol`                                              |
| `params`  | [`SendDraftParams`](../interfaces/SendDraftParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`SendDraftData`](../interfaces/SendDraftData.md), [`SupportDraftNotFoundError`](../../../../index/classes/SupportDraftNotFoundError.md)\>\>
