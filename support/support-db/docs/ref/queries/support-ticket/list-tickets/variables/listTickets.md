[**@saflib/support-db**](../../../../index.md)

---

# Variable: listTickets

> `const` **listTickets**: (`dbKey`, `filter`) => `Promise`\<`ReturnsError`\<[`ListedTicket`](../type-aliases/ListedTicket.md)[], `never`\>\>

Tickets for staff: `open` first (oldest first, so the longest wait is on
top), then `waiting_on_user`, then `closed` (both most recent first).

## Parameters

| Parameter | Type                                                      |
| --------- | --------------------------------------------------------- |
| `dbKey`   | `symbol`                                                  |
| `filter?` | [`ListTicketsFilter`](../interfaces/ListTicketsFilter.md) |

## Returns

`Promise`\<`ReturnsError`\<[`ListedTicket`](../type-aliases/ListedTicket.md)[], `never`\>\>
