[**@saflib/support-db**](../../../../index.md)

---

# Variable: createTicket

> `const` **createTicket**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`CreateTicketData`](../interfaces/CreateTicketData.md), `never`\>\>

Create a ticket with its first message and context, in one transaction.

## Parameters

| Parameter | Type                                                        |
| --------- | ----------------------------------------------------------- |
| `dbKey`   | `symbol`                                                    |
| `params`  | [`CreateTicketParams`](../interfaces/CreateTicketParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`CreateTicketData`](../interfaces/CreateTicketData.md), `never`\>\>
