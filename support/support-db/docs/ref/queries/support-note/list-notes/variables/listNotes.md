[**@saflib/support-db**](../../../../index.md)

---

# Variable: listNotes

> `const` **listNotes**: (`dbKey`, `ticketId`) => `Promise`\<`ReturnsError`\<[`SupportNoteEntity`](../../../../index/interfaces/SupportNoteEntity.md)[], `never`\>\>

A ticket's staff notes, oldest first. Empty for an unknown ticket.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportNoteEntity`](../../../../index/interfaces/SupportNoteEntity.md)[], `never`\>\>
