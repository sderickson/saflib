[**@saflib/support-db**](../../../../index.md)

---

# Variable: listMessages

> `const` **listMessages**: (`dbKey`, `ticketId`) => `Promise`\<`ReturnsError`\<[`SupportMessageEntity`](../../../../index/interfaces/SupportMessageEntity.md)[], `never`\>\>

A ticket's thread, oldest first. Empty for an unknown ticket.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportMessageEntity`](../../../../index/interfaces/SupportMessageEntity.md)[], `never`\>\>
