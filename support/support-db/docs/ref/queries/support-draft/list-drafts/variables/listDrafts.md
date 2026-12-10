[**@saflib/support-db**](../../../../index.md)

---

# Variable: listDrafts

> `const` **listDrafts**: (`dbKey`, `ticketId`) => `Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md)[], `never`\>\>

Every draft on a ticket (pending, sent and discarded), oldest first.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportDraftEntity`](../../../../index/interfaces/SupportDraftEntity.md)[], `never`\>\>
