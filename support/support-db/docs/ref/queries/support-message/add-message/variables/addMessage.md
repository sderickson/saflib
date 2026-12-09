[**@saflib/support-db**](../../../../index.md)

---

# Variable: addMessage

> `const` **addMessage**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`AddMessageData`](../interfaces/AddMessageData.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>

Add a message to a ticket's thread and move the ticket along, in one
transaction: sets the status (and `closed_by`), the author's last-message
time, and clears `reminder_sent_at` so the auto-close clock restarts.

## Parameters

| Parameter | Type                                                    |
| --------- | ------------------------------------------------------- |
| `dbKey`   | `symbol`                                                |
| `params`  | [`AddMessageParams`](../interfaces/AddMessageParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`AddMessageData`](../interfaces/AddMessageData.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>
