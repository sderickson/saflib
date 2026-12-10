[**@saflib/support-db**](../../../../index.md)

---

# Variable: discardDraft

> `const` **discardDraft**: (`dbKey`, `ticketId`, `draftId`) => `Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md), [`SupportDraftNotFoundError`](../../../../index/classes/SupportDraftNotFoundError.md)\>\>

Discard a pending draft; it stays on record as `discarded`.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |
| `draftId`  | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md), [`SupportDraftNotFoundError`](../../../../index/classes/SupportDraftNotFoundError.md)\>\>
