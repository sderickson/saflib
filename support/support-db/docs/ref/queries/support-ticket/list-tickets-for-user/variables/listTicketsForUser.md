[**@saflib/support-db**](../../../../index.md)

---

# Variable: listTicketsForUser

> `const` **listTicketsForUser**: (`dbKey`, `userId`) => `Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md)[], `never`\>\>

A user's tickets, most recently updated first.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `userId`  | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md)[], `never`\>\>
