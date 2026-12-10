[**@saflib/support-db**](../../../../index.md)

---

# Variable: createDraft

> `const` **createDraft**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>

Add a pending draft reply to a ticket. The user doesn't see it.

## Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `dbKey`   | `symbol`                                                  |
| `params`  | [`CreateDraftParams`](../interfaces/CreateDraftParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>
