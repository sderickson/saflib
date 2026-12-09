[**@saflib/support-db**](../../../../index.md)

---

# Variable: addNote

> `const` **addNote**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`SupportNoteEntity`](../../../../index/interfaces/SupportNoteEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>

Add a staff-only note to a ticket. Doesn't change the ticket's status.

## Parameters

| Parameter | Type                                              |
| --------- | ------------------------------------------------- |
| `dbKey`   | `symbol`                                          |
| `params`  | [`AddNoteParams`](../interfaces/AddNoteParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`SupportNoteEntity`](../../../../index/interfaces/SupportNoteEntity.md), [`SupportTicketNotFoundError`](../../../../index/classes/SupportTicketNotFoundError.md)\>\>
