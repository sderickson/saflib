[**@saflib/support-db**](../../../../index.md)

---

# Variable: getTicket

> `const` **getTicket**: (`dbKey`, `id`) => `Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>

Get a ticket by id. Callers check ownership; this doesn't.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>
