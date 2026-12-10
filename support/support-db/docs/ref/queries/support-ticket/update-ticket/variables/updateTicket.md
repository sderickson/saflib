[**@saflib/support-db**](../../../../index.md)

---

# Variable: updateTicket

> `const` **updateTicket**: (`dbKey`, `id`, `patch`) => `Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>

Update a ticket's status, email toggle, assignee or reminder time; bumps `updated_at`.

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `dbKey`   | `symbol`                                                    |
| `id`      | `string`                                                    |
| `patch`   | [`UpdateTicketPatch`](../type-aliases/UpdateTicketPatch.md) |

## Returns

`Promise`\<`ReturnsError`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>
