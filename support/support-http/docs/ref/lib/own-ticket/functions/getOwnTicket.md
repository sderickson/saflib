[**@saflib/support-http**](../../../index.md)

---

# Function: getOwnTicket()

> **getOwnTicket**(`dbKey`, `id`): `Promise`\<`SupportTicketEntity`\>

The ticket if it's the signed-in user's; 404 otherwise, so ids don't leak.

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `dbKey`   | `symbol` |
| `id`      | `string` |

## Returns

`Promise`\<`SupportTicketEntity`\>
