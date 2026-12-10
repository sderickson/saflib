[**@saflib/support-db**](../../../../index.md)

---

# Variable: markTicketRead

> `const` **markTicketRead**: (`dbKey`, `ticketId`, `at`) => `Promise`\<`ReturnsError`\<\{ `read_at`: `Date`; \}, `never`\>\>

Record that the user opened the ticket (`user_read_at`), so staff replies
before now count as read. Leaves `updated_at` alone: reading isn't a
change. Does nothing for an unknown ticket.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |
| `at?`      | `Date`   |

## Returns

`Promise`\<`ReturnsError`\<\{ `read_at`: `Date`; \}, `never`\>\>
